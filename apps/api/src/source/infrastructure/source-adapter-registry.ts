import { Layer } from "effect";
import { env } from "#/platform/config/env.ts";
import { SourceAdapterRegistry } from "#/source/domain/source-adapter-registry.ts";
import { SOURCE_ADAPTERS } from "#/source/infrastructure/adapters/adapter-registry.ts";
import { SOURCE_CATALOG } from "#/source/infrastructure/adapters/source-catalog.ts";

export const sourceAdapterRegistryLayer = Layer.succeed(
	SourceAdapterRegistry,
	SourceAdapterRegistry.of({
		adapterOf: (key) => SOURCE_ADAPTERS[key] ?? null,
		credentialOf: (key) => env[key] ?? null,
		catalog: SOURCE_CATALOG,
	}),
);
