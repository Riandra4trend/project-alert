import { opportunityFacets } from "#/opportunity/application/opportunity-facets.ts";
import { opportunityGet } from "#/opportunity/application/opportunity-get.ts";
import { opportunityList } from "#/opportunity/application/opportunity-list.ts";
import { opportunityAdminRouter } from "#/opportunity/presentation/opportunity-admin-router.ts";
import {
	opportunitySavedRouter,
	opportunitySearchRouter,
} from "#/opportunity/presentation/opportunity-saved-router.ts";
import { implementer } from "#/platform/orpc/implementer.ts";
import { effectRun } from "#/platform/orpc/run-effect.ts";
import type { TORPCContext } from "#/platform/orpc/context.ts";

const viewerIdOf = (context: TORPCContext): string | null =>
	context.session?.user.id ?? null;

const opportunityRouter = implementer.opportunity.router({
	list: implementer.opportunity.list.handler(({ input, context }) =>
		effectRun(context.runtime, opportunityList(input, viewerIdOf(context))),
	),

	get: implementer.opportunity.get.handler(({ input, context }) =>
		effectRun(context.runtime, opportunityGet(input, viewerIdOf(context))),
	),

	facets: implementer.opportunity.facets.handler(({ input, context }) =>
		effectRun(context.runtime, opportunityFacets(input, viewerIdOf(context))),
	),

	saved: opportunitySavedRouter,
	searches: opportunitySearchRouter,
	admin: opportunityAdminRouter,
});

export type TOpportunityRouter = typeof opportunityRouter;

export const opportunityRouterBuild = (): TOpportunityRouter =>
	opportunityRouter;
