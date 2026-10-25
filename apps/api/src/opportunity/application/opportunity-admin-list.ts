import type {
	TOpportunityAdmin,
	TOpportunityAdminList,
	TOpportunityAdminListInput,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import { toOpportunityAdmin } from "#/opportunity/application/to-opportunity-dto.ts";
import {
	OpportunityAdminRepo,
	type TOpportunityAdminRepoId,
} from "#/opportunity/domain/opportunity-admin.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const opportunityAdminList = Effect.fn("opportunityAdminList")(
	function* (
		input: TOpportunityAdminListInput,
		viewerId: string,
		now: Date = new Date(),
	): Effect.fn.Return<
		TOpportunityAdminList,
		EDatabase,
		TOpportunityAdminRepoId
	> {
		const adminRepo = yield* OpportunityAdminRepo;
		const { items, total } = yield* adminRepo.list(input, viewerId);
		return {
			items: [
				...A.map(
					items,
					(row): TOpportunityAdmin => toOpportunityAdmin(row, now),
				),
			],
			total,
			page: input.page,
			pageSize: input.pageSize,
		};
	},
);
