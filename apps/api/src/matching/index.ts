import { Layer } from "effect";
import { matchRouterBuild } from "#/matching/presentation/match-router.ts";

const matchingLayer = Layer.empty;

export const matchingModule: {
	layer: typeof matchingLayer;
	routerBuild: typeof matchRouterBuild;
} = {
	layer: matchingLayer,
	routerBuild: matchRouterBuild,
};
