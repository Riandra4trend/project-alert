import { PERMISSION } from "@app/permissions";
import { notificationAdminRetry } from "#/notification/application/notification-admin-retry.ts";
import {
	notificationPreferences,
	notificationPreferencesUpdate,
} from "#/notification/application/notification-preferences.ts";
import {
	notificationAdminList,
	notificationAdminStats,
	notificationHistory,
} from "#/notification/application/notification-queries.ts";
import { notificationUnsubscribe } from "#/notification/application/notification-unsubscribe.ts";
import {
	implementer,
	permissionGuarded,
	sessionGuarded,
} from "#/platform/orpc/implementer.ts";
import {
	effectRun,
	effectRunTransactional,
} from "#/platform/orpc/run-effect.ts";

const notificationRouter = implementer.notification.router({
	preferences: sessionGuarded.notification.preferences.handler(({ context }) =>
		effectRunTransactional(
			context.runtime,
			notificationPreferences(context.session.user.id),
		),
	),

	updatePreferences: sessionGuarded.notification.updatePreferences.handler(
		({ input, context }) =>
			effectRunTransactional(
				context.runtime,
				notificationPreferencesUpdate(context.session.user.id, input),
			),
	),

	history: sessionGuarded.notification.history.handler(({ input, context }) =>
		effectRun(
			context.runtime,
			notificationHistory(context.session.user.id, input),
		),
	),

	unsubscribe: implementer.notification.unsubscribe.handler(
		({ input, context }) =>
			effectRunTransactional(context.runtime, notificationUnsubscribe(input)),
	),

	adminList: permissionGuarded(
		PERMISSION.NOTIFICATION_READ,
	).notification.adminList.handler(({ input, context }) =>
		effectRun(context.runtime, notificationAdminList(input)),
	),

	adminRetry: permissionGuarded(
		PERMISSION.NOTIFICATION_RETRY,
	).notification.adminRetry.handler(({ input, context }) =>
		effectRunTransactional(
			context.runtime,
			notificationAdminRetry(input, context.session.user.id, new Date()),
		),
	),

	adminStats: permissionGuarded(
		PERMISSION.NOTIFICATION_READ,
	).notification.adminStats.handler(({ context }) =>
		effectRun(context.runtime, notificationAdminStats(new Date())),
	),
});

export type TNotificationRouter = typeof notificationRouter;

export const notificationRouterBuild = (): TNotificationRouter =>
	notificationRouter;
