import { BILLING_EVENT_TYPE, BILLING_PROVIDER, PLAN_CODE } from "@app/schemas";
import { describe, expect, it } from "vitest";
import { billingProvidersCreate } from "#/subscription/infrastructure/billing-providers.ts";

const SETTINGS = {
	webOrigin: "http://localhost:5173",
	webhookSecret: null,
	defaultCode: BILLING_PROVIDER.DEVELOPMENT,
};
const SESSION_ID = "33333333-3333-4333-8333-333333333333";
const NOW_MS = Date.now();

describe("billingProvidersCreate", () => {
	it("exposes no checkout and no webhook provider in production", (): void => {
		const providers = billingProvidersCreate({ ...SETTINGS, production: true });

		expect(providers.checkoutProvider).toBeNull();
		expect(providers.providerOf(BILLING_PROVIDER.DEVELOPMENT)).toBeNull();
	});

	it("builds the web checkout url in development", (): void => {
		const providers = billingProvidersCreate({
			...SETTINGS,
			production: false,
		});

		const checkout = providers.checkoutProvider?.createCheckout({
			sessionId: SESSION_ID,
			userId: "user-1",
			planCode: PLAN_CODE.PRO,
		});

		expect(checkout?.checkoutUrl).toBe(
			`http://localhost:5173/app/billing/checkout?session=${SESSION_ID}`,
		);
		expect(providers.providerOf("unknown")).toBeNull();
	});

	it("signs simulated events so they pass its own webhook verification", (): void => {
		const provider = billingProvidersCreate({
			...SETTINGS,
			production: false,
		}).providerOf(BILLING_PROVIDER.DEVELOPMENT);

		const signed = provider?.simulateEvent?.(
			{
				type: BILLING_EVENT_TYPE.CHECKOUT_COMPLETED,
				userId: "user-1",
				planCode: PLAN_CODE.PRO,
				checkoutSessionId: SESSION_ID,
			},
			NOW_MS,
		);
		const body = signed?.body ?? "";

		expect(
			provider?.verifyWebhook(body, signed?.signature ?? null, NOW_MS),
		).toBe(true);
		expect(
			provider?.verifyWebhook(
				body,
				signed?.signature ?? null,
				NOW_MS + 600_000,
			),
		).toBe(false);
		expect(provider?.parseEvent(body)).toEqual(
			expect.objectContaining({
				eventId: expect.stringMatching(/^dev_[0-9a-f-]{36}$/),
				type: BILLING_EVENT_TYPE.CHECKOUT_COMPLETED,
				checkoutSessionId: SESSION_ID,
			}),
		);
		expect(provider?.parseEvent("{not json")).toBeNull();
	});
});
