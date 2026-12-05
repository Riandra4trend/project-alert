import {
	ALERT_FREQUENCY,
	NOTIFICATION_CHANNEL,
	PLAN_CODE,
	type TEntitlements,
} from "@app/schemas";
import { Effect, Layer } from "effect";
import { vi } from "vitest";
import {
	OpportunityRepo,
	type TOpportunityDetailRow,
	type TOpportunityRepo,
	type TOpportunityRepoId,
} from "#/opportunity/domain/opportunity.ts";
import { rowOf } from "#/opportunity/domain/opportunity-fixtures.test-support.ts";
import {
	SavedOpportunityRepo,
	SavedSearchRepo,
	type TSavedOpportunityRepo,
	type TSavedOpportunityRepoId,
	type TSavedSearchRepo,
	type TSavedSearchRepoId,
} from "#/opportunity/domain/opportunity-saved.ts";
import {
	EntitlementService,
	type TEntitlementGrant,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

export const FREE_ENTITLEMENTS: TEntitlements = {
	alerts: false,
	instantAlerts: false,
	alertFrequencies: [ALERT_FREQUENCY.WEEKLY],
	channels: [NOTIFICATION_CHANNEL.EMAIL],
	maxSavedOpportunities: 10,
	maxSavedSearches: 1,
	listingDelayHours: 24,
	matchExplanations: false,
	dailyAlertCap: 0,
	discoverySearches: 2,
	discoveryMonitoring: false,
	discoveryResults: 50,
};

export const grantOf = (
	patch: Partial<TEntitlements> = {},
	userId: string | null = null,
): TEntitlementGrant => ({
	userId,
	planCode: PLAN_CODE.FREE,
	planName: "Free",
	status: null,
	entitlements: { ...FREE_ENTITLEMENTS, ...patch },
});

export const entitlementLayer = (
	grant: TEntitlementGrant,
): Layer.Layer<TEntitlementServiceId> =>
	Layer.succeed(
		EntitlementService,
		EntitlementService.of({
			forUser: vi.fn().mockReturnValue(Effect.succeed(grant)),
			forUsers: vi.fn(),
		}),
	);

export const detailRowOf = (
	patch: Partial<TOpportunityDetailRow> = {},
): TOpportunityDetailRow => ({
	...rowOf(),
	descriptionText: "Build APIs",
	applicationDeadline: null,
	industry: null,
	tags: [],
	attribution: null,
	job: null,
	project: null,
	...patch,
});

export const opportunityRepoFake = (
	patch: Partial<TOpportunityRepo>,
): Layer.Layer<TOpportunityRepoId> =>
	Layer.succeed(
		OpportunityRepo,
		OpportunityRepo.of({
			list: vi.fn(),
			facets: vi.fn(),
			findDetail: vi.fn(),
			provenance: vi.fn().mockReturnValue(Effect.succeed([])),
			matchFor: vi.fn().mockReturnValue(Effect.succeed(null)),
			expire: vi.fn(),
			...patch,
		}),
	);

export const savedRepoFake = (
	patch: Partial<TSavedOpportunityRepo>,
): Layer.Layer<TSavedOpportunityRepoId> =>
	Layer.succeed(
		SavedOpportunityRepo,
		SavedOpportunityRepo.of({
			list: vi.fn(),
			find: vi.fn().mockReturnValue(Effect.succeed(null)),
			count: vi.fn().mockReturnValue(Effect.succeed(0)),
			isAvailable: vi.fn().mockReturnValue(Effect.succeed(true)),
			save: vi.fn().mockReturnValue(Effect.succeed(undefined)),
			remove: vi.fn(),
			...patch,
		}),
	);

export const savedSearchRepoFake = (
	patch: Partial<TSavedSearchRepo>,
): Layer.Layer<TSavedSearchRepoId> =>
	Layer.succeed(
		SavedSearchRepo,
		SavedSearchRepo.of({
			list: vi.fn(),
			count: vi.fn().mockReturnValue(Effect.succeed(0)),
			create: vi.fn(),
			remove: vi.fn(),
			...patch,
		}),
	);
