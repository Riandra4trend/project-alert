export const WEB_BASE_PATH = "/app";

export const webPathOf = (path: string): string => `${WEB_BASE_PATH}${path}`;

export const WEB_ROUTE = {
	OPPORTUNITIES: "/opportunities",
	DISCOVER: "/discover",
	PIPELINE: "/pipeline",
	ALERTS: "/alerts",
	BILLING: "/billing",
	BILLING_CHECKOUT: "/billing/checkout",
	UNSUBSCRIBE: "/unsubscribe",
} as const;

export const WEB_QUERY = {
	SESSION: "session",
	TOKEN: "token",
} as const;
