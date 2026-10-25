import { API_BASE_PATH } from "@app/contract";
import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import { Effect } from "effect";
import type { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { match } from "ts-pattern";
import type { TAppRuntime } from "#/bootstrap/compose.ts";
import { billingWebhookIngest } from "#/subscription/application/billing-webhook-ingest.ts";
import { BILLING_SIGNATURE } from "#/subscription/domain/billing-signature.ts";
import { ERROR_TAG } from "#/shared/error-tags.ts";
import type { TDomainError } from "#/shared/errors.ts";

export const BILLING_WEBHOOK_ROUTE = `${API_BASE_PATH}/billing/webhooks/:provider`;
export const BILLING_WEBHOOK_MAX_BYTES = 65_536;

const PROVIDER_PARAM = "provider";

const WEBHOOK_STATUS = {
	OK: 200,
	BAD_REQUEST: 400,
	NOT_FOUND: 404,
	PAYLOAD_TOO_LARGE: 413,
	INTERNAL_SERVER_ERROR: 500,
} as const;

type TWebhookStatus = (typeof WEBHOOK_STATUS)[keyof typeof WEBHOOK_STATUS];

type TWebhookResponse = {
	code: TWebhookStatus;
	body: Readonly<Record<string, string | boolean | null>>;
};

export type TBillingWebhookMountDeps = {
	runtime: TAppRuntime;
};

const errorResponse = (error: TDomainError): TWebhookResponse =>
	match(error)
		.with(
			{ _tag: ERROR_TAG.NOT_FOUND },
			(found): TWebhookResponse => ({
				code: WEBHOOK_STATUS.NOT_FOUND,
				body: { message: found.message },
			}),
		)
		.with(
			{ _tag: ERROR_TAG.BAD_REQUEST },
			(found): TWebhookResponse => ({
				code: WEBHOOK_STATUS.BAD_REQUEST,
				body: { message: found.message },
			}),
		)
		.otherwise(
			(): TWebhookResponse => ({
				code: WEBHOOK_STATUS.INTERNAL_SERVER_ERROR,
				body: { message: null },
			}),
		);

export const billingWebhookMount = (
	app: Hono,
	deps: TBillingWebhookMountDeps,
): void => {
	app.post(
		BILLING_WEBHOOK_ROUTE,
		bodyLimit({
			maxSize: BILLING_WEBHOOK_MAX_BYTES,
			onError: (context): Response =>
				context.json(
					{ message: SUBSCRIPTION_MESSAGE.BILLING_PAYLOAD_TOO_LARGE },
					WEBHOOK_STATUS.PAYLOAD_TOO_LARGE,
				),
		}),
		async (context): Promise<Response> => {
			const rawBody = await context.req.text();
			const response = await deps.runtime.runPromise(
				billingWebhookIngest(
					context.req.param(PROVIDER_PARAM),
					rawBody,
					context.req.header(BILLING_SIGNATURE.HEADER) ?? null,
				).pipe(
					Effect.map(
						(outcome): TWebhookResponse => ({
							code: WEBHOOK_STATUS.OK,
							body: { received: true, status: outcome.status },
						}),
					),
					Effect.catch(
						(error): Effect.Effect<TWebhookResponse> =>
							Effect.succeed(errorResponse(error)),
					),
				),
			);

			return context.json(response.body, response.code);
		},
	);
};
