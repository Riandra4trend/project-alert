import { BILLING_PROVIDER } from "@app/schemas";
import { match } from "ts-pattern";
import { z } from "zod";
import { blankAsUndefined } from "#/platform/config/env-parsers.ts";

const PRODUCT_ENV_KEY = {
	COLLECTOR_ALLOW_PRIVATE_HOSTS: "COLLECTOR_ALLOW_PRIVATE_HOSTS",
} as const;

const PRODUCT_ENV_MESSAGE = {
	PRIVATE_HOSTS_FORBIDDEN:
		"COLLECTOR_ALLOW_PRIVATE_HOSTS must stay false in production, because it turns off the outbound network guard.",
} as const;

export const PRODUCT_ENV_DEFAULT = {
	COLLECTOR_USER_AGENT: "ProjectAlertBot/0.1",
	COLLECTOR_CONTACT_URL: "https://github.com/Riandra4trend/project-alert",
	COLLECTOR_CONCURRENCY: 2,
	COLLECTOR_CONCURRENCY_MAX: 8,
	SCHEDULER_TICK_SECONDS: 30,
	SCHEDULER_TICK_MIN_SECONDS: 5,
	SCHEDULER_TICK_MAX_SECONDS: 3_600,
	SECRET_MIN_LENGTH: 32,
} as const;

export const productEnvShape = {
	COLLECTOR_USER_AGENT: z
		.string()
		.min(1)
		.default(PRODUCT_ENV_DEFAULT.COLLECTOR_USER_AGENT),
	COLLECTOR_CONTACT_URL: z
		.url()
		.default(PRODUCT_ENV_DEFAULT.COLLECTOR_CONTACT_URL),
	COLLECTOR_CONCURRENCY: z.coerce
		.number()
		.int()
		.min(1)
		.max(PRODUCT_ENV_DEFAULT.COLLECTOR_CONCURRENCY_MAX)
		.default(PRODUCT_ENV_DEFAULT.COLLECTOR_CONCURRENCY),
	COLLECTOR_ALLOW_PRIVATE_HOSTS: z.preprocess(
		blankAsUndefined,
		z.stringbool().default(false),
	),
	SCHEDULER_ENABLED: z.preprocess(
		blankAsUndefined,
		z.stringbool().default(true),
	),
	SCHEDULER_TICK_SECONDS: z.coerce
		.number()
		.int()
		.min(PRODUCT_ENV_DEFAULT.SCHEDULER_TICK_MIN_SECONDS)
		.max(PRODUCT_ENV_DEFAULT.SCHEDULER_TICK_MAX_SECONDS)
		.default(PRODUCT_ENV_DEFAULT.SCHEDULER_TICK_SECONDS),
	BILLING_PROVIDER: z
		.enum(BILLING_PROVIDER)
		.default(BILLING_PROVIDER.DEVELOPMENT),
	BILLING_WEBHOOK_SECRET: z.preprocess(
		blankAsUndefined,
		z.string().min(PRODUCT_ENV_DEFAULT.SECRET_MIN_LENGTH).optional(),
	),
	FREELANCER_ACCESS_TOKEN: z.preprocess(
		blankAsUndefined,
		z.string().min(1).optional(),
	),
	HIMALAYAS_API_KEY: z.preprocess(
		blankAsUndefined,
		z.string().min(1).optional(),
	),
	PLACES_API_KEY: z.preprocess(blankAsUndefined, z.string().min(1).optional()),
	WEB_SEARCH_API_KEY: z.preprocess(
		blankAsUndefined,
		z.string().min(1).optional(),
	),
};

type TProductEnv = {
	COLLECTOR_ALLOW_PRIVATE_HOSTS: boolean;
};

export const productEnvRefine = (
	env: TProductEnv,
	context: z.RefinementCtx,
	production: boolean,
): void =>
	match(production && env.COLLECTOR_ALLOW_PRIVATE_HOSTS)
		.with(true, (): void => {
			context.addIssue({
				code: "custom",
				path: [PRODUCT_ENV_KEY.COLLECTOR_ALLOW_PRIVATE_HOSTS],
				message: PRODUCT_ENV_MESSAGE.PRIVATE_HOSTS_FORBIDDEN,
			});
		})
		.otherwise((): void => undefined);
