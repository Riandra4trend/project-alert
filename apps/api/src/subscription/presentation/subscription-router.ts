import { PERMISSION } from "@app/permissions";
import { checkoutComplete } from "#/subscription/application/checkout-complete.ts";
import { checkoutCreate } from "#/subscription/application/checkout-create.ts";
import { planList } from "#/subscription/application/plan-list.ts";
import { planUpdate } from "#/subscription/application/plan-update.ts";
import { subscriptionCancel } from "#/subscription/application/subscription-cancel.ts";
import { subscriptionResume } from "#/subscription/application/subscription-resume.ts";
import { subscriptionStatsGet } from "#/subscription/application/subscription-stats-get.ts";
import { subscriptionSummaryGet } from "#/subscription/application/subscription-summary.ts";
import { subscriptionTrialStart } from "#/subscription/application/subscription-trial-start.ts";
import { PLAN_SCOPE } from "#/subscription/domain/plan.ts";
import {
	implementer,
	permissionGuarded,
	sessionGuarded,
} from "#/platform/orpc/implementer.ts";
import {
	effectRun,
	effectRunTransactional,
} from "#/platform/orpc/run-effect.ts";

const subscriptionRouter = implementer.subscription.router({
	plans: implementer.subscription.plans.handler(({ context }) =>
		effectRun(context.runtime, planList(PLAN_SCOPE.ACTIVE)),
	),

	me: sessionGuarded.subscription.me.handler(({ context }) =>
		effectRun(context.runtime, subscriptionSummaryGet(context.session.user.id)),
	),

	startTrial: sessionGuarded.subscription.startTrial.handler(
		({ input, context }) =>
			effectRunTransactional(
				context.runtime,
				subscriptionTrialStart(input, context.session.user.id),
			),
	),

	checkout: sessionGuarded.subscription.checkout.handler(({ input, context }) =>
		effectRunTransactional(
			context.runtime,
			checkoutCreate(input, context.session.user.id),
		),
	),

	completeCheckout: sessionGuarded.subscription.completeCheckout.handler(
		({ input, context }) =>
			effectRun(
				context.runtime,
				checkoutComplete(input, context.session.user.id),
			),
	),

	cancel: sessionGuarded.subscription.cancel.handler(({ context }) =>
		effectRunTransactional(
			context.runtime,
			subscriptionCancel(context.session.user.id),
		),
	),

	resume: sessionGuarded.subscription.resume.handler(({ context }) =>
		effectRunTransactional(
			context.runtime,
			subscriptionResume(context.session.user.id),
		),
	),

	adminPlans: permissionGuarded(
		PERMISSION.SUBSCRIPTION_READ,
	).subscription.adminPlans.handler(({ context }) =>
		effectRun(context.runtime, planList(PLAN_SCOPE.ALL)),
	),

	updatePlan: permissionGuarded(
		PERMISSION.PLAN_UPDATE,
	).subscription.updatePlan.handler(({ input, context }) =>
		effectRunTransactional(
			context.runtime,
			planUpdate(input, context.session.user.id),
		),
	),

	adminStats: permissionGuarded(
		PERMISSION.SUBSCRIPTION_READ,
	).subscription.adminStats.handler(({ context }) =>
		effectRun(context.runtime, subscriptionStatsGet()),
	),
});

export type TSubscriptionRouter = typeof subscriptionRouter;

export const subscriptionRouterBuild = (): TSubscriptionRouter =>
	subscriptionRouter;
