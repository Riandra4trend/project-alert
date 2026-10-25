import type { TPlanList } from "@app/schemas";
import { Effect } from "effect";
import {
	PlanRepo,
	type TPlanRepoId,
	type TPlanScope,
} from "#/subscription/domain/plan.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const planList = Effect.fn("planList")(function* (
	scope: TPlanScope,
): Effect.fn.Return<TPlanList, EDatabase, TPlanRepoId> {
	const repo = yield* PlanRepo;
	const items = yield* repo.list(scope);

	return { items: [...items] };
});
