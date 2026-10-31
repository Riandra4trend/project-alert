import { API_BASE_PATH, ROUTE_PATH } from "@app/contract";
import type { Hono } from "hono";
import type { TAppRuntime } from "#/bootstrap/compose.ts";
import { notificationUnsubscribe } from "#/notification/application/notification-unsubscribe.ts";
import { HTTP_STATUS } from "#/platform/http/http-status.ts";
import { effectRunTransactional } from "#/platform/orpc/run-effect.ts";

export const UNSUBSCRIBE_TOKEN_PARAM = "token";

const MISSING_TOKEN = "";

export const UNSUBSCRIBE_ONE_CLICK_PATH = `${API_BASE_PATH}${ROUTE_PATH.NOTIFICATION_UNSUBSCRIBE}/:${UNSUBSCRIBE_TOKEN_PARAM}`;

export type TUnsubscribeMountDeps = {
	runtime: TAppRuntime;
};

export const unsubscribeMount = (
	app: Hono,
	deps: TUnsubscribeMountDeps,
): void => {
	app.post(UNSUBSCRIBE_ONE_CLICK_PATH, async (context) => {
		await effectRunTransactional(
			deps.runtime,
			notificationUnsubscribe({
				token: context.req.param(UNSUBSCRIBE_TOKEN_PARAM) ?? MISSING_TOKEN,
			}),
		);
		return context.body(null, HTTP_STATUS.OK);
	});
};
