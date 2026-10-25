import type { TOpportunityStats } from "@app/schemas";
import { Effect } from "effect";
import {
	OpportunityAdminRepo,
	type TOpportunityAdminRepoId,
} from "#/opportunity/domain/opportunity-admin.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const opportunityStats = Effect.fn("opportunityStats")(function* (
	now: Date = new Date(),
): Effect.fn.Return<TOpportunityStats, EDatabase, TOpportunityAdminRepoId> {
	const adminRepo = yield* OpportunityAdminRepo;
	return yield* adminRepo.stats(now);
});
