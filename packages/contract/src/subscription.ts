import {
	checkoutCompleteInputSchema,
	checkoutCreateInputSchema,
	checkoutSessionSchema,
	planListSchema,
	planSchema,
	planUpdateInputSchema,
	subscriptionStatsSchema,
	subscriptionSummarySchema,
	subscriptionTrialInputSchema,
} from "@app/schemas";
import { oc } from "@orpc/contract";
import { HTTP_METHOD } from "./http-methods.ts";
import { ROUTE_PATH } from "./route-paths.ts";

export const subscriptionContract = {
	plans: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.PLANS })
		.output(planListSchema),

	me: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.ME_SUBSCRIPTION })
		.output(subscriptionSummarySchema),

	startTrial: oc
		.route({ method: HTTP_METHOD.POST, path: ROUTE_PATH.ME_SUBSCRIPTION_TRIAL })
		.input(subscriptionTrialInputSchema)
		.output(subscriptionSummarySchema),

	checkout: oc
		.route({
			method: HTTP_METHOD.POST,
			path: ROUTE_PATH.ME_SUBSCRIPTION_CHECKOUT,
		})
		.input(checkoutCreateInputSchema)
		.output(checkoutSessionSchema),

	completeCheckout: oc
		.route({ method: HTTP_METHOD.POST, path: ROUTE_PATH.CHECKOUT_COMPLETE })
		.input(checkoutCompleteInputSchema)
		.output(subscriptionSummarySchema),

	cancel: oc
		.route({
			method: HTTP_METHOD.POST,
			path: ROUTE_PATH.ME_SUBSCRIPTION_CANCEL,
		})
		.output(subscriptionSummarySchema),

	resume: oc
		.route({
			method: HTTP_METHOD.POST,
			path: ROUTE_PATH.ME_SUBSCRIPTION_RESUME,
		})
		.output(subscriptionSummarySchema),

	adminPlans: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.ADMIN_PLANS })
		.output(planListSchema),

	updatePlan: oc
		.route({ method: HTTP_METHOD.PATCH, path: ROUTE_PATH.ADMIN_PLAN })
		.input(planUpdateInputSchema)
		.output(planSchema),

	adminStats: oc
		.route({
			method: HTTP_METHOD.GET,
			path: ROUTE_PATH.ADMIN_SUBSCRIPTION_STATS,
		})
		.output(subscriptionStatsSchema),
};
