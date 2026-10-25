import { Effect } from "effect";
import { SourceRepo, type TSourceRepoId } from "#/source/domain/source.ts";
import {
	SourceAdapterRegistry,
	type TSourceAdapterRegistryId,
} from "#/source/domain/source-adapter-registry.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const sourceCatalogEnsure = Effect.fn("sourceCatalogEnsure")(
	function* (): Effect.fn.Return<
		number,
		EDatabase,
		TSourceRepoId | TSourceAdapterRegistryId
	> {
		const sources = yield* SourceRepo;
		const registry = yield* SourceAdapterRegistry;

		return yield* sources.catalogUpsert(registry.catalog);
	},
);
