const E2E_DATABASE_NAME = "app_web_e2e";
const DATABASE_NAME_PATTERN = /\/[^/]+$/;

export const BASE_DATABASE_URL =
	process.env.DATABASE_URL ?? "postgres://app:app@localhost:5432/app";

export const WEB_E2E_DATABASE_URL = BASE_DATABASE_URL.replace(
	DATABASE_NAME_PATTERN,
	`/${E2E_DATABASE_NAME}`,
);

export const ADMIN_DATABASE_URL = BASE_DATABASE_URL.replace(
	DATABASE_NAME_PATTERN,
	"/postgres",
);
