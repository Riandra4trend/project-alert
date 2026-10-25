import { savedOpportunityAdd } from "#/opportunity/application/saved-opportunity-add.ts";
import { savedOpportunityList } from "#/opportunity/application/saved-opportunity-list.ts";
import { savedOpportunityRemove } from "#/opportunity/application/saved-opportunity-remove.ts";
import { savedSearchCreate } from "#/opportunity/application/saved-search-create.ts";
import { savedSearchList } from "#/opportunity/application/saved-search-list.ts";
import { savedSearchRemove } from "#/opportunity/application/saved-search-remove.ts";
import { implementer, sessionGuarded } from "#/platform/orpc/implementer.ts";
import {
	effectRun,
	effectRunTransactional,
} from "#/platform/orpc/run-effect.ts";

export const opportunitySavedRouter = implementer.opportunity.saved.router({
	list: sessionGuarded.opportunity.saved.list.handler(({ input, context }) =>
		effectRun(
			context.runtime,
			savedOpportunityList(input, context.session.user.id),
		),
	),

	add: sessionGuarded.opportunity.saved.add.handler(({ input, context }) =>
		effectRunTransactional(
			context.runtime,
			savedOpportunityAdd(input, context.session.user.id),
		),
	),

	remove: sessionGuarded.opportunity.saved.remove.handler(
		({ input, context }) =>
			effectRunTransactional(
				context.runtime,
				savedOpportunityRemove(input, context.session.user.id),
			),
	),
});

export const opportunitySearchRouter = implementer.opportunity.searches.router({
	list: sessionGuarded.opportunity.searches.list.handler(({ context }) =>
		effectRun(context.runtime, savedSearchList(context.session.user.id)),
	),

	create: sessionGuarded.opportunity.searches.create.handler(
		({ input, context }) =>
			effectRunTransactional(
				context.runtime,
				savedSearchCreate(input, context.session.user.id),
			),
	),

	remove: sessionGuarded.opportunity.searches.remove.handler(
		({ input, context }) =>
			effectRunTransactional(
				context.runtime,
				savedSearchRemove(input, context.session.user.id),
			),
	),
});
