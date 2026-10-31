import { Layer } from "effect";
import { opportunityExpire } from "#/opportunity/application/opportunity-expire.ts";
import { opportunityAdminRepoLayer } from "#/opportunity/infrastructure/opportunity-admin-repository.ts";
import { opportunityIngestLayer } from "#/opportunity/infrastructure/opportunity-ingest-repository.ts";
import { opportunityRepoLayer } from "#/opportunity/infrastructure/opportunity-repository.ts";
import { savedOpportunityRepoLayer } from "#/opportunity/infrastructure/saved-opportunity-repository.ts";
import { savedSearchRepoLayer } from "#/opportunity/infrastructure/saved-search-repository.ts";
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

const opportunityLayer = Layer.mergeAll(
	opportunityRepoLayer,
	opportunityIngestLayer,
	opportunityAdminRepoLayer,
	savedOpportunityRepoLayer,
	savedSearchRepoLayer,
);

export const opportunityModule: {
	layer: typeof opportunityLayer;
	routerBuild: typeof opportunityRouterBuild;
	expire: typeof opportunityExpire;
} = {
	layer: opportunityLayer,
	routerBuild: opportunityRouterBuild,
	expire: opportunityExpire,
};
