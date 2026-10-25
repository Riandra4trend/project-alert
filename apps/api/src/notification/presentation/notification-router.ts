import { ORPCError } from "@orpc/server";
import { implementer } from "#/platform/orpc/implementer.ts";

const NOT_IMPLEMENTED = "NOT_IMPLEMENTED";

const notImplemented = (): never => {
	throw new ORPCError(NOT_IMPLEMENTED);
};

const notificationRouter = implementer.notification.router({
	preferences: implementer.notification.preferences.handler(notImplemented),
	updatePreferences:
		implementer.notification.updatePreferences.handler(notImplemented),
	history: implementer.notification.history.handler(notImplemented),
	unsubscribe: implementer.notification.unsubscribe.handler(notImplemented),
	adminList: implementer.notification.adminList.handler(notImplemented),
	adminRetry: implementer.notification.adminRetry.handler(notImplemented),
	adminStats: implementer.notification.adminStats.handler(notImplemented),
});

export type TNotificationRouter = typeof notificationRouter;

export const notificationRouterBuild = (): TNotificationRouter =>
	notificationRouter;
