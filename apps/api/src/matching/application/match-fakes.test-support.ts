import { A } from "@mobily/ts-belt";
import { Effect, Layer } from "effect";
import { vi } from "vitest";
import {
	MatchCandidateRepo,
	type TMatchCandidateRepo,
	type TMatchRecentPage,
} from "#/matching/domain/match-candidates.ts";
import {
	MatchRepo,
	type TMatchCreated,
	type TMatchInsert,
	type TMatchRepo,
} from "#/matching/domain/match-repository.ts";
import type {
	TMatchOpportunity,
	TMatchProfile,
} from "#/matching/domain/match-subject.ts";
import {
	NotificationScheduler,
	type TNotificationScheduler,
} from "#/notification/index.ts";
import type { TDb } from "#/platform/db/client.ts";
import { DbService } from "#/platform/db/db-service.ts";
import {
	EntitlementService,
	type TEntitlementGrant,
	type TEntitlementService,
} from "#/subscription/index.ts";

export type TMatchWorld = {
	opportunities: readonly TMatchOpportunity[];
	profiles: readonly TMatchProfile[];
	alertUserIds: readonly string[];
	existing: readonly string[];
};

const keyOf = (userId: string, opportunityId: string): string =>
	`${userId}/${opportunityId}`;

const grantOf = (userId: string, alerts: boolean): TEntitlementGrant => ({
	userId,
	planCode: alerts ? "pro" : "free",
	planName: alerts ? "Pro" : "Free",
	status: null,
	entitlements: {
		alerts,
		instantAlerts: alerts,
		alertFrequencies: [],
		channels: [],
		maxSavedOpportunities: null,
		maxSavedSearches: 0,
		listingDelayHours: 0,
		matchExplanations: alerts,
		dailyAlertCap: 0,
		discoverySearches: 0,
		discoveryMonitoring: alerts,
		discoveryResults: 0,
	},
});

const dbFake = {
	transaction: async <A>(run: (tx: TDb) => Promise<A>): Promise<A> =>
		run(dbFake),
} as unknown as TDb;

export const matchWorldCreate = (world: TMatchWorld) => {
	const stored = new Set<string>(world.existing);
	const counter = { next: 0 };

	const insertMany = vi.fn(
		(rows: readonly TMatchInsert[]): ReturnType<TMatchRepo["insertMany"]> =>
			Effect.sync((): readonly TMatchCreated[] =>
				A.filterMap(rows, (row): TMatchCreated | undefined => {
					const key = keyOf(row.userId, row.opportunityId);
					counter.next += 1;
					const fresh = !stored.has(key);
					stored.add(key);
					return fresh
						? {
								id: `match-${counter.next}`,
								userId: row.userId,
								opportunityId: row.opportunityId,
								score: row.score,
							}
						: undefined;
				}),
			),
	);
	const markMatched = vi.fn(
		(): ReturnType<TMatchRepo["markMatched"]> => Effect.void,
	);
	const scheduleMatches = vi.fn(
		(): ReturnType<TNotificationScheduler["scheduleMatches"]> =>
			Effect.succeed({
				queuedInstant: 0,
				pendingDigest: 0,
				skipped: 0,
				duplicates: 0,
			}),
	);
	const opportunitiesByIds = vi.fn(
		(
			ids: readonly string[],
		): ReturnType<TMatchCandidateRepo["opportunitiesByIds"]> =>
			Effect.succeed(
				A.filter(world.opportunities, (found): boolean =>
					A.includes(ids, found.id),
				),
			),
	);
	const pendingIds = vi.fn(
		(
			_updatedBefore: Date,
			_limit: number,
		): ReturnType<TMatchCandidateRepo["pendingIds"]> => Effect.succeed([]),
	);
	const recentFor = vi.fn(
		(
			_profile: TMatchProfile,
			_page: TMatchRecentPage,
		): ReturnType<TMatchCandidateRepo["recentFor"]> =>
			Effect.succeed(world.opportunities),
	);
	const profileOf = vi.fn(
		(userId: string): ReturnType<TMatchCandidateRepo["profileOf"]> =>
			Effect.succeed(
				A.find(world.profiles, (found): boolean => found.userId === userId) ??
					null,
			),
	);
	const forUsers = vi.fn(
		(userIds: readonly string[]): ReturnType<TEntitlementService["forUsers"]> =>
			Effect.succeed(
				new Map(
					A.map(userIds, (userId): [string, TEntitlementGrant] => [
						userId,
						grantOf(userId, A.includes(world.alertUserIds, userId)),
					]),
				),
			),
	);
	const forUser = vi.fn(
		(userId: string | null): ReturnType<TEntitlementService["forUser"]> =>
			Effect.succeed(
				grantOf(userId ?? "", A.includes(world.alertUserIds, userId ?? "")),
			),
	);

	const layer = Layer.mergeAll(
		Layer.succeed(
			MatchRepo,
			MatchRepo.of({
				insertMany,
				markMatched,
				list: vi.fn(),
				counts: vi.fn(),
				feedbackSet: vi.fn(),
			}),
		),
		Layer.succeed(
			MatchCandidateRepo,
			MatchCandidateRepo.of({
				opportunitiesByIds,
				profilesFor: (): ReturnType<TMatchCandidateRepo["profilesFor"]> =>
					Effect.succeed(world.profiles),
				pendingIds,
				profileOf,
				recentFor,
			}),
		),
		Layer.succeed(
			NotificationScheduler,
			NotificationScheduler.of({ scheduleMatches }),
		),
		Layer.succeed(
			EntitlementService,
			EntitlementService.of({ forUser, forUsers }),
		),
		Layer.succeed(DbService, DbService.of({ db: dbFake })),
	);

	return {
		layer,
		stored,
		spies: {
			insertMany,
			markMatched,
			scheduleMatches,
			opportunitiesByIds,
			pendingIds,
			recentFor,
			profileOf,
			forUsers,
			forUser,
		},
	};
};
