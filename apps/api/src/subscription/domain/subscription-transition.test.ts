import {
	SUBSCRIPTION_EVENT_TYPE,
	SUBSCRIPTION_STATUS,
	PLAN_CODE,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	ACTIVE,
	ANNUAL,
	at,
	CANCELED,
	NOW_MS,
	PAST_DUE,
	PRO,
	stateOf,
	TRIAL,
	transitionApply as apply,
} from "#/subscription/domain/subscription-transition.test-support.ts";
import { SUBSCRIPTION_TRIGGER } from "#/subscription/domain/subscription-trigger.ts";

describe("subscriptionTransition", () => {
	it("starts a trial from nothing and records the trial use", (): void => {
		const result = apply(null, SUBSCRIPTION_TRIGGER.TRIAL_START);

		expect(result?.eventType).toBe(SUBSCRIPTION_EVENT_TYPE.TRIAL_STARTED);
		expect(result?.fromStatus).toBeNull();
		expect(result?.next.status).toBe(SUBSCRIPTION_STATUS.TRIALING);
		expect(result?.next.trialEndsAt).toEqual(at(PRO.trialDays));
		expect(result?.next.trialUsedAt).toEqual(new Date(NOW_MS));
	});

	it("activates a first checkout and clamps the month end to the last day", (): void => {
		const result = apply(null, SUBSCRIPTION_TRIGGER.CHECKOUT_COMPLETED);

		expect(result?.eventType).toBe(SUBSCRIPTION_EVENT_TYPE.ACTIVATED);
		expect(result?.next.status).toBe(SUBSCRIPTION_STATUS.ACTIVE);
		expect(result?.next.currentPeriodStart).toEqual(new Date(NOW_MS));
		expect(result?.next.currentPeriodEnd).toEqual(
			new Date(Date.UTC(2026, 1, 28, 12, 0, 0)),
		);
	});

	it("extends an active subscription from its current end and calls it a renewal", (): void => {
		const result = apply(
			ACTIVE,
			SUBSCRIPTION_TRIGGER.CHECKOUT_COMPLETED,
			ANNUAL,
		);

		expect(result?.eventType).toBe(SUBSCRIPTION_EVENT_TYPE.RENEWED);
		expect(result?.next.planCode).toBe(PLAN_CODE.PRO_ANNUAL);
		expect(result?.next.currentPeriodEnd).toEqual(
			new Date(Date.UTC(2027, 1, 20, 12, 0, 0)),
		);
	});

	it("converts a trial to a paid period starting now", (): void => {
		const result = apply(TRIAL, SUBSCRIPTION_TRIGGER.CHECKOUT_COMPLETED);

		expect(result?.eventType).toBe(SUBSCRIPTION_EVENT_TYPE.ACTIVATED);
		expect(result?.next.trialEndsAt).toBeNull();
		expect(result?.next.trialUsedAt).toEqual(TRIAL.trialUsedAt);
	});

	it("moves through payment failure, renewal, provider cancel and revocation", (): void => {
		expect(
			apply(ACTIVE, SUBSCRIPTION_TRIGGER.PAYMENT_FAILED)?.next.status,
		).toBe(SUBSCRIPTION_STATUS.PAST_DUE);
		expect(apply(PAST_DUE, SUBSCRIPTION_TRIGGER.RENEWED)?.next.status).toBe(
			SUBSCRIPTION_STATUS.ACTIVE,
		);
		const canceled = apply(ACTIVE, SUBSCRIPTION_TRIGGER.PROVIDER_CANCELED);
		expect(canceled?.next).toEqual(
			expect.objectContaining({
				status: SUBSCRIPTION_STATUS.CANCELED,
				cancelAtPeriodEnd: true,
				currentPeriodEnd: ACTIVE.currentPeriodEnd,
			}),
		);
		const revoked = apply(CANCELED, SUBSCRIPTION_TRIGGER.REVOKED);
		expect(revoked?.eventType).toBe(SUBSCRIPTION_EVENT_TYPE.REVOKED);
		expect(revoked?.next).toEqual(
			expect.objectContaining({
				status: SUBSCRIPTION_STATUS.EXPIRED,
				currentPeriodEnd: new Date(NOW_MS),
				endedAt: new Date(NOW_MS),
			}),
		);
	});

	it("lets a user cancel and resume before the period ends", (): void => {
		const canceled = apply(ACTIVE, SUBSCRIPTION_TRIGGER.USER_CANCELED);
		expect(canceled?.next.status).toBe(SUBSCRIPTION_STATUS.CANCELED);
		expect(canceled?.next.currentPeriodEnd).toEqual(ACTIVE.currentPeriodEnd);

		const resumed = apply(
			canceled?.next ?? null,
			SUBSCRIPTION_TRIGGER.USER_RESUMED,
		);
		expect(resumed?.eventType).toBe(SUBSCRIPTION_EVENT_TYPE.RESUMED);
		expect(resumed?.next).toEqual(
			expect.objectContaining({
				status: SUBSCRIPTION_STATUS.ACTIVE,
				cancelAtPeriodEnd: false,
				canceledAt: null,
			}),
		);
	});

	it("keeps trial access until the trial end when a trial is canceled and resumed", (): void => {
		const canceled = apply(TRIAL, SUBSCRIPTION_TRIGGER.USER_CANCELED);
		expect(canceled?.next.currentPeriodEnd).toEqual(TRIAL.trialEndsAt);

		const resumed = apply(
			canceled?.next ?? null,
			SUBSCRIPTION_TRIGGER.USER_RESUMED,
		);
		expect(resumed?.next.status).toBe(SUBSCRIPTION_STATUS.TRIALING);
		expect(resumed?.next.currentPeriodEnd).toBeNull();
	});

	it("expires lapsed subscriptions only", (): void => {
		expect(
			apply(
				stateOf(SUBSCRIPTION_STATUS.ACTIVE, { currentPeriodEnd: at(-1) }),
				SUBSCRIPTION_TRIGGER.EXPIRED,
			)?.next.status,
		).toBe(SUBSCRIPTION_STATUS.EXPIRED);
		expect(
			apply(
				stateOf(SUBSCRIPTION_STATUS.PAST_DUE, { currentPeriodEnd: at(-4) }),
				SUBSCRIPTION_TRIGGER.EXPIRED,
			)?.eventType,
		).toBe(SUBSCRIPTION_EVENT_TYPE.EXPIRED);
		expect(apply(PAST_DUE, SUBSCRIPTION_TRIGGER.EXPIRED)).toBeNull();
		expect(apply(ACTIVE, SUBSCRIPTION_TRIGGER.EXPIRED)).toBeNull();
	});
});
