import { A } from "@mobily/ts-belt";
import { Clock, Effect } from "effect";
import { matchInsertsFor } from "#/matching/application/match-inserts.ts";
import {
	MatchCandidateRepo,
	type TMatchCandidateRepoId,
	type TMatchRecentPage,
} from "#/matching/domain/match-candidates.ts";
import {
	MatchRepo,
	type TMatchRepoId,
} from "#/matching/domain/match-repository.ts";
import type { TMatchProfile } from "#/matching/domain/match-subject.ts";
import type { TMatchBackfillJob } from "#/platform/queue/job-payloads.ts";
import type { EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

const MS_PER_DAY = 86_400_000;

export const MATCH_BACKFILL = {
	WINDOW_DAYS: 14,
	PAGE_SIZE: 500,
	MAX_PAGES: 40,
} as const;

export type TMatchBackfillOutcome = {
	scanned: number;
	created: number;
};

const BACKFILL_START: TMatchBackfillOutcome = { scanned: 0, created: 0 };

type TBackfillServices = TMatchCandidateRepoId | TMatchRepoId;

const backfillFrom = Effect.fnUntraced(function* (
	profile: TMatchProfile,
	page: TMatchRecentPage,
	now: Date,
	outcome: TMatchBackfillOutcome,
	pagesLeft: number,
): Effect.fn.Return<TMatchBackfillOutcome, EDatabase, TBackfillServices> {
	const candidateRepo = yield* MatchCandidateRepo;
	const matchRepo = yield* MatchRepo;
	const opportunities = yield* candidateRepo.recentFor(profile, page);
	const created = yield* matchRepo.insertMany(
		matchInsertsFor(opportunities, [profile], now),
	);
	const next: TMatchBackfillOutcome = {
		scanned: outcome.scanned + opportunities.length,
		created: outcome.created + created.length,
	};

	if (opportunities.length < page.limit || pagesLeft <= 1) {
		return next;
	}

	return yield* backfillFrom(
		profile,
		{
			since: page.since,
			afterId: A.last(opportunities)?.id ?? null,
			limit: page.limit,
		},
		now,
		next,
		pagesLeft - 1,
	);
});

export const matchBackfill = Effect.fn("matchBackfill")(function* (
	job: TMatchBackfillJob,
): Effect.fn.Return<
	TMatchBackfillOutcome,
	EDatabase,
	TBackfillServices | TEntitlementServiceId
> {
	const entitlements = yield* EntitlementService;
	const candidateRepo = yield* MatchCandidateRepo;
	const grant = yield* entitlements.forUser(job.userId);

	if (!grant.entitlements.alerts) {
		return BACKFILL_START;
	}

	const profile = yield* candidateRepo.profileOf(job.userId);

	if (profile === null) {
		return BACKFILL_START;
	}

	const now = new Date(yield* Clock.currentTimeMillis);
	const since = new Date(
		now.getTime() - MATCH_BACKFILL.WINDOW_DAYS * MS_PER_DAY,
	);
	return yield* backfillFrom(
		profile,
		{ since, afterId: null, limit: MATCH_BACKFILL.PAGE_SIZE },
		now,
		BACKFILL_START,
		MATCH_BACKFILL.MAX_PAGES,
	);
});
