import { randomUUID } from "node:crypto";
import { WEB_QUERY, WEB_ROUTE, webPathOf } from "@app/contract";
import { BILLING_PROVIDER, billingWebhookEventSchema } from "@app/schemas";
import { match } from "ts-pattern";
import type { TBillingProviderEvent } from "#/subscription/domain/billing-event.ts";
import type {
	TBillingProviderAdapter,
	TProviderCheckout,
	TSignedBillingEvent,
} from "#/subscription/domain/billing-provider.ts";
import {
	billingSignatureHeaderOf,
	billingSignatureVerify,
	unixSecondsOf,
} from "#/subscription/domain/billing-signature.ts";

export type TDevelopmentBillingSettings = {
	webOrigin: string;
	webhookSecret: string | null;
};

const DEVELOPMENT_WEBHOOK_SECRET =
	"development-only-billing-webhook-secret-never-used-in-production";
const DEVELOPMENT_EVENT_PREFIX = "dev_";

const jsonParse = (raw: string): unknown => {
	try {
		return JSON.parse(raw);
	} catch {
		return null;
	}
};

const eventParse = (rawBody: string): TBillingProviderEvent | null => {
	const payload = jsonParse(rawBody);
	const parsed = billingWebhookEventSchema.safeParse(payload);

	return match(parsed)
		.with(
			{ success: true },
			({ data }): TBillingProviderEvent => ({
				eventId: data.id,
				type: data.type,
				occurredAt: new Date(data.createdAt),
				userId: data.data.userId,
				planCode: data.data.planCode,
				checkoutSessionId: data.data.checkoutSessionId,
				payload: payload as Record<string, unknown>,
			}),
		)
		.otherwise((): null => null);
};

export const developmentBillingProviderCreate = (
	settings: TDevelopmentBillingSettings,
): TBillingProviderAdapter => {
	const secret = settings.webhookSecret ?? DEVELOPMENT_WEBHOOK_SECRET;

	return {
		code: BILLING_PROVIDER.DEVELOPMENT,
		createCheckout: (request): TProviderCheckout => {
			const url = new URL(
				webPathOf(WEB_ROUTE.BILLING_CHECKOUT),
				settings.webOrigin,
			);
			url.searchParams.set(WEB_QUERY.SESSION, request.sessionId);
			return {
				checkoutUrl: url.toString(),
				providerSessionId: request.sessionId,
			};
		},
		verifyWebhook: (rawBody, signature, nowMs): boolean =>
			billingSignatureVerify(signature, rawBody, secret, nowMs),
		parseEvent: eventParse,
		simulateEvent: (draft, nowMs): TSignedBillingEvent => {
			const body = JSON.stringify({
				id: `${DEVELOPMENT_EVENT_PREFIX}${randomUUID()}`,
				type: draft.type,
				createdAt: new Date(nowMs).toISOString(),
				data: {
					userId: draft.userId,
					planCode: draft.planCode,
					checkoutSessionId: draft.checkoutSessionId,
				},
			});
			return {
				body,
				signature: billingSignatureHeaderOf(secret, unixSecondsOf(nowMs), body),
			};
		},
	};
};
