import { PERMISSION } from "@app/permissions";
import { opportunityAdminList } from "#/opportunity/application/opportunity-admin-list.ts";
import { opportunityModerate } from "#/opportunity/application/opportunity-moderate.ts";
import { opportunityStats } from "#/opportunity/application/opportunity-stats.ts";
import { implementer, permissionGuarded } from "#/platform/orpc/implementer.ts";
import {
	effectRun,
	effectRunTransactional,
} from "#/platform/orpc/run-effect.ts";

export const opportunityAdminRouter = implementer.opportunity.admin.router({
	list: permissionGuarded(
		PERMISSION.OPPORTUNITY_REVIEW,
	).opportunity.admin.list.handler(({ input, context }) =>
		effectRun(
			context.runtime,
			opportunityAdminList(input, context.session.user.id),
		),
	),

	moderate: permissionGuarded(
		PERMISSION.OPPORTUNITY_MODERATE,
	).opportunity.admin.moderate.handler(({ input, context }) =>
		effectRunTransactional(
			context.runtime,
			opportunityModerate(input, context.session.user.id),
		),
	),

	stats: permissionGuarded(
		PERMISSION.OPPORTUNITY_REVIEW,
	).opportunity.admin.stats.handler(({ context }) =>
		effectRun(context.runtime, opportunityStats()),
	),
});
