import { Layer } from "effect";
import { sourceCatalogEnsure } from "#/source/application/source-catalog-ensure.ts";
import { sourceCollect } from "#/source/application/source-collect.ts";
import { sourceSchedulerTick } from "#/source/application/source-scheduler-tick.ts";
import { sourceFetcherLayer } from "#/source/infrastructure/fetcher/source-fetcher-layer.ts";
import { sourceAdapterRegistryLayer } from "#/source/infrastructure/source-adapter-registry.ts";
import { sourceRepoLayer } from "#/source/infrastructure/source-repository.ts";
import { sourceRunRepoLayer } from "#/source/infrastructure/source-run-repository.ts";
import { sourceRouterBuild } from "#/source/presentation/source-router.ts";

export type { TSourceCollectOutcome } from "#/source/application/source-collect.ts";
export type { TSchedulerTickReport } from "#/source/application/source-scheduler-tick.ts";

const sourceLayer = Layer.mergeAll(
	sourceRepoLayer,
	sourceRunRepoLayer,
	sourceFetcherLayer,
	sourceAdapterRegistryLayer,
);

export const sourceModule: {
	layer: typeof sourceLayer;
	routerBuild: typeof sourceRouterBuild;
	catalogEnsure: typeof sourceCatalogEnsure;
	schedulerTick: typeof sourceSchedulerTick;
	collect: typeof sourceCollect;
} = {
	layer: sourceLayer,
	routerBuild: sourceRouterBuild,
	catalogEnsure: sourceCatalogEnsure,
	schedulerTick: sourceSchedulerTick,
	collect: sourceCollect,
};
