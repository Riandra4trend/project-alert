import type { TOpportunityUnsaveInput } from "@app/schemas";
import { Effect } from "effect";
import {
	SavedOpportunityRepo,
	type TSavedOpportunityRepoId,
} from "#/opportunity/domain/opportunity-saved.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const savedOpportunityRemove = Effect.fn("savedOpportunityRemove")(
	function* (
		input: TOpportunityUnsaveInput,
		userId: string,
	): Effect.fn.Return<
		TOpportunityUnsaveInput,
		EDatabase,
		TSavedOpportunityRepoId
	> {
		const savedRepo = yield* SavedOpportunityRepo;
		yield* savedRepo.remove(input.opportunityId, userId);
		return { opportunityId: input.opportunityId };
	},
);
