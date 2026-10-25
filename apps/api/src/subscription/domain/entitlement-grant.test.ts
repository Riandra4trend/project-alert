import {
	PLAN_CODE,
	SUBSCRIPTION_STATUS,
	type TPlan,
	type TSubscriptionStatus,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import { entitlementGrantOf } from "#/subscription/domain/entitlement-grant.ts";
import {
	PLAN_CATALOG,
	PLAN_CATALOG_LIST,
} from "#/subscription/domain/plan-catalog.ts";
import type { TSubscriptionState } from "#/subscription/domain/subscription.ts";

const NOW_MS = Date.UTC(2026, 9, 25, 12, 0, 0);
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const at = (offsetMs: number): Date => new Date(NOW_MS + offsetMs);

const stateOf = (
	status: TSubscriptionStatus,
	dates: Partial<TSubscriptionState> = {},
): TSubscriptionState => ({
	planCode: PLAN_CODE.PRO,
	status,
	currentPeriodStart: null,
	currentPeriodEnd: null,
	trialEndsAt: null,
	trialUsedAt: null,
	cancelAtPeriodEnd: false,
	canceledAt: null,
	endedAt: null,
	...dates,
});

type TCase = {
	name: string;
	state: TSubscriptionState;
	plan: string;
	status: TSubscriptionStatus;
};

const CASES: readonly TCase[] = [
	{
		name: "trial before its end",
		state: stateOf(SUBSCRIPTION_STATUS.TRIALING, { trialEndsAt: at(HOUR_MS) }),
		plan: PLAN_CODE.PRO,
		status: SUBSCRIPTION_STATUS.TRIALING,
	},
	{
		name: "trial after its end",
		state: stateOf(SUBSCRIPTION_STATUS.TRIALING, { trialEndsAt: at(-HOUR_MS) }),
		plan: PLAN_CODE.FREE,
		status: SUBSCRIPTION_STATUS.EXPIRED,
	},
	{
		name: "trial without an end date",
		state: stateOf(SUBSCRIPTION_STATUS.TRIALING),
		plan: PLAN_CODE.FREE,
		status: SUBSCRIPTION_STATUS.EXPIRED,
	},
	{
		name: "active inside the period",
		state: stateOf(SUBSCRIPTION_STATUS.ACTIVE, {
			currentPeriodEnd: at(DAY_MS),
		}),
		plan: PLAN_CODE.PRO,
		status: SUBSCRIPTION_STATUS.ACTIVE,
	},
	{
		name: "active after the period",
		state: stateOf(SUBSCRIPTION_STATUS.ACTIVE, { currentPeriodEnd: at(-1) }),
		plan: PLAN_CODE.FREE,
		status: SUBSCRIPTION_STATUS.EXPIRED,
	},
	{
		name: "canceled inside the period",
		state: stateOf(SUBSCRIPTION_STATUS.CANCELED, {
			currentPeriodEnd: at(DAY_MS),
			cancelAtPeriodEnd: true,
		}),
		plan: PLAN_CODE.PRO,
		status: SUBSCRIPTION_STATUS.CANCELED,
	},
	{
		name: "canceled after the period",
		state: stateOf(SUBSCRIPTION_STATUS.CANCELED, {
			currentPeriodEnd: at(-DAY_MS),
		}),
		plan: PLAN_CODE.FREE,
		status: SUBSCRIPTION_STATUS.EXPIRED,
	},
	{
		name: "past due inside the grace",
		state: stateOf(SUBSCRIPTION_STATUS.PAST_DUE, {
			currentPeriodEnd: at(-2 * DAY_MS),
		}),
		plan: PLAN_CODE.PRO,
		status: SUBSCRIPTION_STATUS.PAST_DUE,
	},
	{
		name: "past due after the grace",
		state: stateOf(SUBSCRIPTION_STATUS.PAST_DUE, {
			currentPeriodEnd: at(-3 * DAY_MS - 1),
		}),
		plan: PLAN_CODE.FREE,
		status: SUBSCRIPTION_STATUS.EXPIRED,
	},
	{
		name: "expired even with a future period",
		state: stateOf(SUBSCRIPTION_STATUS.EXPIRED, {
			currentPeriodEnd: at(DAY_MS),
		}),
		plan: PLAN_CODE.FREE,
		status: SUBSCRIPTION_STATUS.EXPIRED,
	},
];

describe("entitlementGrantOf", () => {
	it.each(CASES)("resolves $name", (testCase: TCase): void => {
		const grant = entitlementGrantOf(
			"user-1",
			testCase.state,
			PLAN_CATALOG_LIST,
			NOW_MS,
		);

		expect(grant.planCode).toBe(testCase.plan);
		expect(grant.status).toBe(testCase.status);
		expect(grant.entitlements).toEqual(
			PLAN_CATALOG[testCase.plan as keyof typeof PLAN_CATALOG].entitlements,
		);
	});

	it("gives anonymous visitors and users without a subscription the free plan", (): void => {
		const anonymous = entitlementGrantOf(null, null, PLAN_CATALOG_LIST, NOW_MS);
		const unsubscribed = entitlementGrantOf(
			"user-1",
			null,
			PLAN_CATALOG_LIST,
			NOW_MS,
		);

		expect(anonymous).toEqual({
			userId: null,
			planCode: PLAN_CODE.FREE,
			planName: PLAN_CATALOG[PLAN_CODE.FREE].name,
			status: null,
			entitlements: PLAN_CATALOG[PLAN_CODE.FREE].entitlements,
		});
		expect(unsubscribed.planCode).toBe(PLAN_CODE.FREE);
		expect(unsubscribed.status).toBeNull();
	});

	it("reads entitlements from the stored plan rather than the catalog", (): void => {
		const edited: TPlan = {
			...PLAN_CATALOG[PLAN_CODE.PRO],
			entitlements: {
				...PLAN_CATALOG[PLAN_CODE.PRO].entitlements,
				dailyAlertCap: 7,
			},
		};
		const state = stateOf(SUBSCRIPTION_STATUS.ACTIVE, {
			currentPeriodEnd: at(DAY_MS),
		});

		const grant = entitlementGrantOf("user-1", state, [edited], NOW_MS);

		expect(grant.entitlements.dailyAlertCap).toBe(7);
	});

	it("falls back to the catalog when the plan table has no row", (): void => {
		const state = stateOf(SUBSCRIPTION_STATUS.ACTIVE, {
			currentPeriodEnd: at(DAY_MS),
		});

		const grant = entitlementGrantOf("user-1", state, [], NOW_MS);

		expect(grant.entitlements).toEqual(
			PLAN_CATALOG[PLAN_CODE.PRO].entitlements,
		);
	});
});
