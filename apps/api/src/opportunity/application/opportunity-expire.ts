import { Effect } from "effect";
import {
	OpportunityRepo,
	type TOpportunityRepoId,
} from "#/opportunity/domain/opportunity.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const opportunityExpire = Effect.fn("opportunityExpire")(function* (
	now: Date = new Date(),
): Effect.fn.Return<number, EDatabase, TOpportunityRepoId> {
	const opportunityRepo = yield* OpportunityRepo;
	return yield* opportunityRepo.expire(now);
});
