import { Effect } from "effect";
import { PlanRepo, type TPlanRepoId } from "#/subscription/domain/plan.ts";
import { PLAN_CATALOG_LIST } from "#/subscription/domain/plan-catalog.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const planCatalogEnsure = Effect.fn("planCatalogEnsure")(
	function* (): Effect.fn.Return<number, EDatabase, TPlanRepoId> {
		const repo = yield* PlanRepo;

		return yield* repo.insertMissing(PLAN_CATALOG_LIST);
	},
);
