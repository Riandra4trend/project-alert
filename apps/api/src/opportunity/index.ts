import { Layer } from "effect";
import { opportunityRouterBuild } from "#/opportunity/presentation/opportunity-router.ts";

export type {
	TCompensationDraft,
	TJobDraft,
	TOpportunityDraft,
	TProjectDraft,
} from "#/opportunity/domain/opportunity-draft.ts";
export {
	OpportunityIngest,
	type TIngestOutcome,
	type TOpportunityIngest,
	type TOpportunityIngestId,
} from "#/opportunity/domain/opportunity-ingest.ts";

const opportunityLayer = Layer.empty;

export const opportunityModule: {
	layer: typeof opportunityLayer;
	routerBuild: typeof opportunityRouterBuild;
} = {
	layer: opportunityLayer,
	routerBuild: opportunityRouterBuild,
};
