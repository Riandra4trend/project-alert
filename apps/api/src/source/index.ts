import { Layer } from "effect";
import { sourceRouterBuild } from "#/source/presentation/source-router.ts";

const sourceLayer = Layer.empty;

export const sourceModule: {
	layer: typeof sourceLayer;
	routerBuild: typeof sourceRouterBuild;
} = {
	layer: sourceLayer,
	routerBuild: sourceRouterBuild,
};
