import type {
	TOpportunityList,
	TOpportunityListInput,
	TOpportunitySummary,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import { toOpportunitySummary } from "#/opportunity/application/to-opportunity-dto.ts";
import { listingCutoffOf } from "#/opportunity/domain/opportunity-access.ts";
import {
	OpportunityRepo,
	type TOpportunityRepoId,
} from "#/opportunity/domain/opportunity.ts";
import type { EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

export const opportunityList = Effect.fn("opportunityList")(function* (
	input: TOpportunityListInput,
	viewerId: string | null,
	now: Date = new Date(),
): Effect.fn.Return<
	TOpportunityList,
	EDatabase,
	TOpportunityRepoId | TEntitlementServiceId
> {
	const entitlementService = yield* EntitlementService;
	const opportunityRepo = yield* OpportunityRepo;

	const grant = yield* entitlementService.forUser(viewerId);
	const delayHours = grant.entitlements.listingDelayHours;
	const page = yield* opportunityRepo.list(input, {
		viewerId,
		cutoff: listingCutoffOf(now, delayHours),
		now,
	});

	return {
		items: [
			...A.map(
				page.items,
				(row): TOpportunitySummary => toOpportunitySummary(row, now),
			),
		],
		total: page.total,
		page: input.page,
		pageSize: input.pageSize,
		access: {
			planCode: grant.planCode,
			delayHours,
			hiddenCount: page.hiddenCount,
		},
	};
});
