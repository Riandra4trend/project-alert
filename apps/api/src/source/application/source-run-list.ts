import type {
	TSourceRun,
	TSourceRunList,
	TSourceRunListInput,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import { toSourceRunDto } from "#/source/application/to-source-run-dto.ts";
import {
	SourceRunRepo,
	type TSourceRunRepoId,
} from "#/source/domain/source-run.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const sourceRunList = Effect.fn("sourceRunList")(function* (
	input: TSourceRunListInput,
): Effect.fn.Return<TSourceRunList, EDatabase, TSourceRunRepoId> {
	const runs = yield* SourceRunRepo;
	const { items, total } = yield* runs.list(input);

	return {
		items: A.map(
			items,
			(row): TSourceRun => toSourceRunDto(row, row.sourceName),
		),
		total,
		page: input.page,
		pageSize: input.pageSize,
	};
});
