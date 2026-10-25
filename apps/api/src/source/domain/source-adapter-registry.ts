import { Context } from "effect";
import type {
	TSourceAdapter,
	TSourceCatalogEntry,
	TSourceCredential,
} from "#/source/domain/source-adapter.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TSourceAdapterRegistry = {
	adapterOf: (key: string) => TSourceAdapter | null;
	credentialOf: (key: TSourceCredential) => string | null;
	catalog: readonly TSourceCatalogEntry[];
};

export type TSourceAdapterRegistryId = TServiceId<
	typeof REPO_TAG.SOURCE_ADAPTERS
>;

export const SourceAdapterRegistry = Context.Service<
	TSourceAdapterRegistryId,
	TSourceAdapterRegistry
>(REPO_TAG.SOURCE_ADAPTERS);
