import { ACTIVITY_ACTION } from "@app/activity";
import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import {
	BILLING_PROVIDER,
	PLAN_CODE,
	SUBSCRIPTION_EVENT_TYPE,
	SUBSCRIPTION_STATUS,
	type TSubscriptionSummary,
} from "@app/schemas";
import { Effect, Layer } from "effect";
import { describe, expect, it } from "vitest";
import {
	daysFromNow,
	memoryStoreOf,
	subscriptionRowOf,
	subscriptionTestLayer,
	type TMemoryStore,
	USER_ID,
} from "#/subscription/application/subscription-fakes.test-support.ts";
import { subscriptionTrialStart } from "#/subscription/application/subscription-trial-start.ts";
import { BillingProviders } from "#/subscription/domain/billing-provider.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import { EBadRequest, EConflict } from "#/shared/errors.ts";

const providersLayer = Layer.succeed(
	BillingProviders,
	BillingProviders.of({
		defaultCode: BILLING_PROVIDER.DEVELOPMENT,
		checkoutProvider: null,
		providerOf: (): null => null,
	}),
);

const program = (
	store: TMemoryStore,
	planCode: string,
): Effect.Effect<TSubscriptionSummary, unknown> =>
	subscriptionTrialStart({ planCode }, USER_ID).pipe(
		Effect.provide(Layer.merge(subscriptionTestLayer(store), providersLayer)),
	);

const succeed = (
	store: TMemoryStore,
	planCode: string = PLAN_CODE.PRO,
): Promise<TSubscriptionSummary> => Effect.runPromise(program(store, planCode));

const fail = (
	store: TMemoryStore,
	planCode: string = PLAN_CODE.PRO,
): Promise<unknown> =>
	Effect.runPromise(program(store, planCode).pipe(Effect.flip));

describe("subscriptionTrialStart", () => {
	it("starts a trial for a user who never had one", async (): Promise<void> => {
		const store = memoryStoreOf();

		const summary = await succeed(store);

		expect(summary.status).toBe(SUBSCRIPTION_STATUS.TRIALING);
		expect(summary.planCode).toBe(PLAN_CODE.PRO);
		expect(summary.trialAvailable).toBe(false);
		expect(summary.entitlements.alerts).toBe(true);
		expect(store.subscriptions.get(USER_ID)?.trialUsedAt).not.toBeNull();
		expect(store.events).toEqual([
			expect.objectContaining({
				type: SUBSCRIPTION_EVENT_TYPE.TRIAL_STARTED,
				fromStatus: null,
				toStatus: SUBSCRIPTION_STATUS.TRIALING,
			}),
		]);
		expect(store.activities).toEqual([
			expect.objectContaining({
				action: ACTIVITY_ACTION.SUBSCRIPTION_TRIAL_START,
			}),
		]);
		expect(store.published).toEqual([
			expect.objectContaining({ name: QUEUE_NAME.MATCH_BACKFILL }),
		]);
	});

	it("refuses a second trial once the first was used, even after it expired", async (): Promise<void> => {
		const store = memoryStoreOf([
			subscriptionRowOf({
				status: SUBSCRIPTION_STATUS.EXPIRED,
				trialUsedAt: daysFromNow(-30),
				trialEndsAt: daysFromNow(-23),
			}),
		]);

		const error = await fail(store, PLAN_CODE.PRO_ANNUAL);

		expect(error).toBeInstanceOf(EConflict);
		expect((error as EConflict).message).toBe(
			SUBSCRIPTION_MESSAGE.TRIAL_ALREADY_USED,
		);
		expect(store.events).toEqual([]);
		expect(store.published).toEqual([]);
	});

	it("refuses a trial while a paid subscription is active", async (): Promise<void> => {
		const store = memoryStoreOf([
			subscriptionRowOf({
				status: SUBSCRIPTION_STATUS.ACTIVE,
				currentPeriodStart: daysFromNow(-1),
				currentPeriodEnd: daysFromNow(29),
			}),
		]);

		const error = await fail(store);

		expect(error).toBeInstanceOf(EConflict);
		expect((error as EConflict).message).toBe(
			SUBSCRIPTION_MESSAGE.ALREADY_SUBSCRIBED,
		);
		expect(store.events).toEqual([]);
	});

	it("refuses the free plan, which has no trial", async (): Promise<void> => {
		const store = memoryStoreOf();

		const error = await fail(store, PLAN_CODE.FREE);

		expect(error).toBeInstanceOf(EBadRequest);
		expect(store.subscriptions.size).toBe(0);
	});
});
