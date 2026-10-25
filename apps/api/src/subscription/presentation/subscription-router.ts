import { ORPCError } from "@orpc/server";
import { implementer } from "#/platform/orpc/implementer.ts";

const NOT_IMPLEMENTED = "NOT_IMPLEMENTED";

const notImplemented = (): never => {
	throw new ORPCError(NOT_IMPLEMENTED);
};

const subscriptionRouter = implementer.subscription.router({
	plans: implementer.subscription.plans.handler(notImplemented),
	me: implementer.subscription.me.handler(notImplemented),
	startTrial: implementer.subscription.startTrial.handler(notImplemented),
	checkout: implementer.subscription.checkout.handler(notImplemented),
	completeCheckout:
		implementer.subscription.completeCheckout.handler(notImplemented),
	cancel: implementer.subscription.cancel.handler(notImplemented),
	resume: implementer.subscription.resume.handler(notImplemented),
	adminPlans: implementer.subscription.adminPlans.handler(notImplemented),
	updatePlan: implementer.subscription.updatePlan.handler(notImplemented),
	adminStats: implementer.subscription.adminStats.handler(notImplemented),
});

export type TSubscriptionRouter = typeof subscriptionRouter;

export const subscriptionRouterBuild = (): TSubscriptionRouter =>
	subscriptionRouter;
