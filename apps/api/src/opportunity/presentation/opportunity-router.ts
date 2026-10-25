import { ORPCError } from "@orpc/server";
import { implementer } from "#/platform/orpc/implementer.ts";

const NOT_IMPLEMENTED = "NOT_IMPLEMENTED";

const notImplemented = (): never => {
	throw new ORPCError(NOT_IMPLEMENTED);
};

const opportunityRouter = implementer.opportunity.router({
	list: implementer.opportunity.list.handler(notImplemented),
	get: implementer.opportunity.get.handler(notImplemented),
	facets: implementer.opportunity.facets.handler(notImplemented),
	saved: {
		list: implementer.opportunity.saved.list.handler(notImplemented),
		add: implementer.opportunity.saved.add.handler(notImplemented),
		remove: implementer.opportunity.saved.remove.handler(notImplemented),
	},
	searches: {
		list: implementer.opportunity.searches.list.handler(notImplemented),
		create: implementer.opportunity.searches.create.handler(notImplemented),
		remove: implementer.opportunity.searches.remove.handler(notImplemented),
	},
	admin: {
		list: implementer.opportunity.admin.list.handler(notImplemented),
		moderate: implementer.opportunity.admin.moderate.handler(notImplemented),
		stats: implementer.opportunity.admin.stats.handler(notImplemented),
	},
});

export type TOpportunityRouter = typeof opportunityRouter;

export const opportunityRouterBuild = (): TOpportunityRouter =>
	opportunityRouter;
