import type { TSource, TSourceList, TSourcePublicList } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Clock, Effect } from "effect";
import {
	toSourceDto,
	toSourcePublicDto,
} from "#/source/application/to-source-dto.ts";
import { SourceRepo, type TSourceRepoId } from "#/source/domain/source.ts";
import {
	SourceAdapterRegistry,
	type TSourceAdapterRegistryId,
} from "#/source/domain/source-adapter-registry.ts";
import { healthWindowStart } from "#/source/domain/source-health.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const sourceList = Effect.fn("sourceList")(
	function* (): Effect.fn.Return<
		TSourceList,
		EDatabase,
		TSourceRepoId | TSourceAdapterRegistryId
	> {
		const sources = yield* SourceRepo;
		const registry = yield* SourceAdapterRegistry;
		const nowMs = yield* Clock.currentTimeMillis;
		const rows = yield* sources.listWithStats(
			healthWindowStart(new Date(nowMs)),
		);

		return {
			items: [...A.map(rows, (row): TSource => toSourceDto(row, registry))],
		};
	},
);

export const sourcePublicList = Effect.fn("sourcePublicList")(
	function* (): Effect.fn.Return<TSourcePublicList, EDatabase, TSourceRepoId> {
		const sources = yield* SourceRepo;
		const rows = yield* sources.listPublic();

		return { items: [...A.map(rows, toSourcePublicDto)] };
	},
);
