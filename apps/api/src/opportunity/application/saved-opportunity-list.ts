import type {
	TSavedOpportunity,
	TSavedOpportunityList,
	TSavedOpportunityListInput,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import { toSavedOpportunity } from "#/opportunity/application/to-saved-dto.ts";
import {
	SavedOpportunityRepo,
	type TSavedOpportunityRepoId,
} from "#/opportunity/domain/opportunity-saved.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const savedOpportunityList = Effect.fn("savedOpportunityList")(
	function* (
		input: TSavedOpportunityListInput,
		userId: string,
		now: Date = new Date(),
	): Effect.fn.Return<
		TSavedOpportunityList,
		EDatabase,
		TSavedOpportunityRepoId
	> {
		const savedRepo = yield* SavedOpportunityRepo;
		const { items, total } = yield* savedRepo.list(input, userId);
		return {
			items: [
				...A.map(
					items,
					(row): TSavedOpportunity => toSavedOpportunity(row, now),
				),
			],
			total,
			page: input.page,
			pageSize: input.pageSize,
		};
	},
);
