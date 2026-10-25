import { ACTIVITY_ACTION } from "@app/activity";
import {
	BILLING_EVENT_STATUS,
	BILLING_EVENT_TYPE,
	BILLING_PROVIDER,
	CHECKOUT_STATUS,
	PLAN_CODE,
	SUBSCRIPTION_EVENT_TYPE,
	SUBSCRIPTION_STATUS,
} from "@app/schemas";
import { Effect } from "effect";
import { beforeEach, describe, expect, it } from "vitest";
import {
	billingStoreOf,
	billingTestLayer,
	SECRET,
	signatureOf as signed,
	type TBillingStore,
	webhookBodyOf as bodyOf,
} from "#/subscription/application/billing-fakes.test-support.ts";
import { billingWebhookIngest } from "#/subscription/application/billing-webhook-ingest.ts";
import {
	daysFromNow,
	memoryStoreOf,
	subscriptionRowOf,
	type TMemoryStore,
	USER_ID,
} from "#/subscription/application/subscription-fakes.test-support.ts";
import {
	BILLING_INGEST_DUPLICATE,
	type TBillingIngestOutcome,
} from "#/subscription/domain/billing-event.ts";
import { EBadRequest, ENotFound } from "#/shared/errors.ts";

describe("billingWebhookIngest", () => {
	let store: TMemoryStore;
	let billing: TBillingStore;
	const ingest = (
		provider: string,
		body: string,
		signature: string | null,
	): Promise<TBillingIngestOutcome> =>
		Effect.runPromise(
			billingWebhookIngest(provider, body, signature).pipe(
				Effect.provide(billingTestLayer(store, billing)),
			),
		);
	const ingestError = (
		provider: string,
		body: string,
		signature: string | null,
	): Promise<unknown> =>
		Effect.runPromise(
			billingWebhookIngest(provider, body, signature).pipe(
				Effect.provide(billingTestLayer(store, billing)),
				Effect.flip,
			),
		);

	beforeEach((): void => {
		store = memoryStoreOf();
		billing = billingStoreOf();
	});

	it("activates the subscription from a signed checkout.completed event", async (): Promise<void> => {
		const body = bodyOf("evt_1", BILLING_EVENT_TYPE.CHECKOUT_COMPLETED);

		const outcome = await ingest(
			BILLING_PROVIDER.DEVELOPMENT,
			body,
			signed(body),
		);

		expect(outcome).toEqual({
			status: BILLING_EVENT_STATUS.PROCESSED,
			error: null,
		});
		expect(store.subscriptions.get(USER_ID)?.status).toBe(
			SUBSCRIPTION_STATUS.ACTIVE,
		);
		expect(billing.session.status).toBe(CHECKOUT_STATUS.COMPLETED);
		expect(billing.events.get("evt_1")?.status).toBe(
			BILLING_EVENT_STATUS.PROCESSED,
		);
		expect(store.events).toEqual([
			expect.objectContaining({ type: SUBSCRIPTION_EVENT_TYPE.ACTIVATED }),
		]);
		expect(store.activities).toEqual([
			expect.objectContaining({
				action: ACTIVITY_ACTION.SUBSCRIPTION_ACTIVATE,
			}),
		]);
		expect(store.published).toHaveLength(1);
	});

	it("acknowledges a duplicate event without processing it again", async (): Promise<void> => {
		const body = bodyOf("evt_dup", BILLING_EVENT_TYPE.CHECKOUT_COMPLETED);
		await ingest(BILLING_PROVIDER.DEVELOPMENT, body, signed(body));
		const periodEnd = store.subscriptions.get(USER_ID)?.currentPeriodEnd;

		const outcome = await ingest(
			BILLING_PROVIDER.DEVELOPMENT,
			body,
			signed(body),
		);

		expect(outcome.status).toBe(BILLING_INGEST_DUPLICATE);
		expect(store.events).toHaveLength(1);
		expect(store.activities).toHaveLength(1);
		expect(store.published).toHaveLength(1);
		expect(store.subscriptions.get(USER_ID)?.currentPeriodEnd).toEqual(
			periodEnd,
		);
	});

	it("rejects a tampered body, a wrong secret and a missing signature", async (): Promise<void> => {
		const body = bodyOf("evt_bad", BILLING_EVENT_TYPE.CHECKOUT_COMPLETED);
		const tampered = body.replace(PLAN_CODE.PRO, PLAN_CODE.PRO_ANNUAL);

		expect(
			await ingestError(BILLING_PROVIDER.DEVELOPMENT, tampered, signed(body)),
		).toBeInstanceOf(EBadRequest);
		expect(
			await ingestError(
				BILLING_PROVIDER.DEVELOPMENT,
				body,
				signed(body, `${SECRET}x`),
			),
		).toBeInstanceOf(EBadRequest);
		expect(
			await ingestError(BILLING_PROVIDER.DEVELOPMENT, body, null),
		).toBeInstanceOf(EBadRequest);
		expect(billing.events.size).toBe(0);
		expect(store.subscriptions.size).toBe(0);
	});

	it("answers not found for an unknown provider", async (): Promise<void> => {
		const body = bodyOf("evt_x", BILLING_EVENT_TYPE.CHECKOUT_COMPLETED);

		expect(await ingestError("unknown", body, signed(body))).toBeInstanceOf(
			ENotFound,
		);
	});

	it("records an illegal transition as a failed event and leaves the subscription alone", async (): Promise<void> => {
		const trial = subscriptionRowOf({
			status: SUBSCRIPTION_STATUS.TRIALING,
			trialEndsAt: daysFromNow(3),
			trialUsedAt: daysFromNow(-4),
		});
		store = memoryStoreOf([trial]);
		const body = bodyOf("evt_renew", BILLING_EVENT_TYPE.SUBSCRIPTION_RENEWED);

		const outcome = await ingest(
			BILLING_PROVIDER.DEVELOPMENT,
			body,
			signed(body),
		);

		expect(outcome.status).toBe(BILLING_EVENT_STATUS.FAILED);
		expect(billing.events.get("evt_renew")).toEqual({
			status: BILLING_EVENT_STATUS.FAILED,
			error: expect.any(String),
		});
		expect(store.subscriptions.get(USER_ID)).toEqual(trial);
		expect(store.events).toEqual([]);
	});

	it("marks only the checkout session as failed for checkout.failed", async (): Promise<void> => {
		const body = bodyOf("evt_fail", BILLING_EVENT_TYPE.CHECKOUT_FAILED);

		const outcome = await ingest(
			BILLING_PROVIDER.DEVELOPMENT,
			body,
			signed(body),
		);

		expect(outcome.status).toBe(BILLING_EVENT_STATUS.PROCESSED);
		expect(billing.session.status).toBe(CHECKOUT_STATUS.FAILED);
		expect(store.subscriptions.size).toBe(0);
	});
});
