import type { TBillingEventType, TBillingProvider } from "@app/schemas";
import { Context } from "effect";
import type { TBillingProviderEvent } from "#/subscription/domain/billing-event.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TCheckoutRequest = {
	sessionId: string;
	userId: string;
	planCode: string;
};

export type TProviderCheckout = {
	checkoutUrl: string;
	providerSessionId: string;
};

export type TSimulatedEventDraft = {
	type: TBillingEventType;
	userId: string;
	planCode: string;
	checkoutSessionId: string | null;
};

export type TSignedBillingEvent = {
	body: string;
	signature: string;
};

export type TBillingProviderAdapter = {
	code: TBillingProvider;
	createCheckout: (request: TCheckoutRequest) => TProviderCheckout;
	verifyWebhook: (
		rawBody: string,
		signature: string | null,
		nowMs: number,
	) => boolean;
	parseEvent: (rawBody: string) => TBillingProviderEvent | null;
	simulateEvent:
		| ((draft: TSimulatedEventDraft, nowMs: number) => TSignedBillingEvent)
		| null;
};

export type TBillingProviders = {
	defaultCode: TBillingProvider;
	checkoutProvider: TBillingProviderAdapter | null;
	providerOf: (code: string) => TBillingProviderAdapter | null;
};

export type TBillingProvidersId = TServiceId<typeof REPO_TAG.BILLING_PROVIDER>;

export const BillingProviders = Context.Service<
	TBillingProvidersId,
	TBillingProviders
>(REPO_TAG.BILLING_PROVIDER);
