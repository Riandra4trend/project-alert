import { Layer } from "effect";
import { matchBackfill } from "#/matching/application/match-backfill.ts";
import { matchOpportunities } from "#/matching/application/match-opportunities.ts";
import { matchSweep } from "#/matching/application/match-sweep.ts";
import { matchCandidateRepoLayer } from "#/matching/infrastructure/match-candidate-repository.ts";
import { matchRepoLayer } from "#/matching/infrastructure/match-repository.ts";
import { matchRouterBuild } from "#/matching/presentation/match-router.ts";

export type { TMatchBackfillOutcome } from "#/matching/application/match-backfill.ts";
export type { TMatchRunOutcome } from "#/matching/application/match-opportunities.ts";
export type { TMatchSweepOutcome } from "#/matching/application/match-sweep.ts";

const matchingLayer = Layer.mergeAll(matchRepoLayer, matchCandidateRepoLayer);

export const matchingModule: {
	layer: typeof matchingLayer;
	routerBuild: typeof matchRouterBuild;
	matchOpportunities: typeof matchOpportunities;
	matchSweep: typeof matchSweep;
	matchBackfill: typeof matchBackfill;
} = {
	layer: matchingLayer,
	routerBuild: matchRouterBuild,
	matchOpportunities,
	matchSweep,
	matchBackfill,
};
