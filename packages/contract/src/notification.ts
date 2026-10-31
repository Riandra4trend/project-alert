import {
	notificationAdminListInputSchema,
	notificationAdminListSchema,
	notificationAdminSchema,
	notificationIdInputSchema,
	notificationListInputSchema,
	notificationListSchema,
	notificationPreferenceSchema,
	notificationPreferenceUpdateInputSchema,
	notificationStatsSchema,
	notificationUnsubscribeInputSchema,
	notificationUnsubscribeOutputSchema,
} from "@app/schemas";
import { oc } from "@orpc/contract";
import { HTTP_METHOD } from "./http-methods.ts";
import { ROUTE_PATH } from "./route-paths.ts";

export const notificationContract = {
	preferences: oc
		.route({
			method: HTTP_METHOD.GET,
			path: ROUTE_PATH.ME_NOTIFICATION_PREFERENCES,
		})
		.output(notificationPreferenceSchema),

	updatePreferences: oc
		.route({
			method: HTTP_METHOD.PUT,
			path: ROUTE_PATH.ME_NOTIFICATION_PREFERENCES,
		})
		.input(notificationPreferenceUpdateInputSchema)
		.output(notificationPreferenceSchema),

	history: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.ME_NOTIFICATIONS })
		.input(notificationListInputSchema)
		.output(notificationListSchema),

	unsubscribe: oc
		.route({
			method: HTTP_METHOD.POST,
			path: ROUTE_PATH.NOTIFICATION_UNSUBSCRIBE,
		})
		.input(notificationUnsubscribeInputSchema)
		.output(notificationUnsubscribeOutputSchema),

	adminList: oc
		.route({ method: HTTP_METHOD.GET, path: ROUTE_PATH.ADMIN_NOTIFICATIONS })
		.input(notificationAdminListInputSchema)
		.output(notificationAdminListSchema),

	adminRetry: oc
		.route({
			method: HTTP_METHOD.POST,
			path: ROUTE_PATH.ADMIN_NOTIFICATION_RETRY,
		})
		.input(notificationIdInputSchema)
		.output(notificationAdminSchema),

	adminStats: oc
		.route({
			method: HTTP_METHOD.GET,
			path: ROUTE_PATH.ADMIN_NOTIFICATION_STATS,
		})
		.output(notificationStatsSchema),
};
