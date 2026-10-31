import { PLAN_CODE, SUBSCRIPTION_STATUS } from "@app/schemas";
import { A, D } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import {
	canCancel,
	canResume,
	canStartTrial,
	canUpgrade,
	comparablePlans,
	hasLiveSubscription,
	isCurrentPlan,
	isPaidPlan,
	isPaidSubscription,
	trialPlanFor,
} from "#/libs/subscription/plan-actions.ts";
import {
	ANNUAL_PLAN,
	FREE_PLAN,
	FREE_SUMMARY,
	PRO_PLAN,
	summaryWith,
} from "#/libs/subscription/__tests__/fixtures.ts";

const PRO_ACTIVE = summaryWith({
	planCode: PLAN_CODE.PRO,
	status: SUBSCRIPTION_STATUS.ACTIVE,
	trialAvailable: false,
});
const PRO_TRIAL = summaryWith({
	planCode: PLAN_CODE.PRO,
	status: SUBSCRIPTION_STATUS.TRIALING,
	trialAvailable: false,
});

describe("isPaidPlan", () => {
	it("is true only for a price above zero", (): void => {
		expect(isPaidPlan(PRO_PLAN)).toBe(true);
		expect(isPaidPlan(FREE_PLAN)).toBe(false);
	});
});

describe("isPaidSubscription", () => {
	it("is true for active and past due", (): void => {
		expect(isPaidSubscription(PRO_ACTIVE)).toBe(true);
		expect(
			isPaidSubscription(summaryWith({ status: SUBSCRIPTION_STATUS.PAST_DUE })),
		).toBe(true);
	});

	it("is false for free, trial and ended", (): void => {
		expect(isPaidSubscription(FREE_SUMMARY)).toBe(false);
		expect(isPaidSubscription(PRO_TRIAL)).toBe(false);
		expect(
			isPaidSubscription(summaryWith({ status: SUBSCRIPTION_STATUS.EXPIRED })),
		).toBe(false);
	});
});

describe("hasLiveSubscription", () => {
	it("includes trials", (): void => {
		expect(hasLiveSubscription(PRO_TRIAL)).toBe(true);
		expect(hasLiveSubscription(PRO_ACTIVE)).toBe(true);
		expect(hasLiveSubscription(FREE_SUMMARY)).toBe(false);
	});
});

describe("isCurrentPlan", () => {
	it("compares plan codes", (): void => {
		expect(isCurrentPlan(PRO_ACTIVE, PRO_PLAN)).toBe(true);
		expect(isCurrentPlan(PRO_ACTIVE, ANNUAL_PLAN)).toBe(false);
	});
});

describe("canStartTrial", () => {
	it("allows a free user with an unused trial on a trial plan", (): void => {
		expect(canStartTrial(FREE_SUMMARY, PRO_PLAN)).toBe(true);
	});

	it("refuses without trial days, on a free plan or once used", (): void => {
		expect(canStartTrial(FREE_SUMMARY, ANNUAL_PLAN)).toBe(false);
		expect(
			canStartTrial(FREE_SUMMARY, D.merge(FREE_PLAN, { trialDays: 7 })),
		).toBe(false);
		expect(
			canStartTrial(summaryWith({ trialAvailable: false }), PRO_PLAN),
		).toBe(false);
	});

	it("refuses while a subscription is live", (): void => {
		expect(
			canStartTrial(D.merge(PRO_ACTIVE, { trialAvailable: true }), PRO_PLAN),
		).toBe(false);
	});
});

describe("canUpgrade", () => {
	it("allows any paid active plan for a free user", (): void => {
		expect(canUpgrade(FREE_SUMMARY, PRO_PLAN)).toBe(true);
		expect(canUpgrade(FREE_SUMMARY, ANNUAL_PLAN)).toBe(true);
	});

	it("allows paying for the trial plan", (): void => {
		expect(canUpgrade(PRO_TRIAL, PRO_PLAN)).toBe(true);
	});

	it("refuses the free plan, inactive plans and the current paid plan", (): void => {
		expect(canUpgrade(FREE_SUMMARY, FREE_PLAN)).toBe(false);
		expect(canUpgrade(FREE_SUMMARY, D.merge(PRO_PLAN, { active: false }))).toBe(
			false,
		);
		expect(canUpgrade(PRO_ACTIVE, PRO_PLAN)).toBe(false);
		expect(canUpgrade(PRO_ACTIVE, ANNUAL_PLAN)).toBe(true);
	});
});

describe("canCancel", () => {
	it("allows active and trialing subscriptions", (): void => {
		expect(canCancel(PRO_ACTIVE)).toBe(true);
		expect(canCancel(PRO_TRIAL)).toBe(true);
	});

	it("refuses free, past due and already canceling", (): void => {
		expect(canCancel(FREE_SUMMARY)).toBe(false);
		expect(
			canCancel(summaryWith({ status: SUBSCRIPTION_STATUS.PAST_DUE })),
		).toBe(false);
		expect(canCancel(D.merge(PRO_ACTIVE, { cancelAtPeriodEnd: true }))).toBe(
			false,
		);
	});
});

describe("canResume", () => {
	it("follows the cancel at period end flag", (): void => {
		expect(canResume(D.merge(PRO_ACTIVE, { cancelAtPeriodEnd: true }))).toBe(
			true,
		);
		expect(canResume(PRO_ACTIVE)).toBe(false);
		expect(
			canResume(
				D.merge(PRO_ACTIVE, {
					cancelAtPeriodEnd: true,
					status: SUBSCRIPTION_STATUS.EXPIRED,
				}),
			),
		).toBe(false);
	});
});

describe("comparablePlans", () => {
	it("keeps active plans sorted by sort order", (): void => {
		const plans = comparablePlans([
			ANNUAL_PLAN,
			D.merge(PRO_PLAN, { code: "legacy", active: false }),
			PRO_PLAN,
			FREE_PLAN,
		]);
		expect(A.map(plans, (plan) => plan.code)).toEqual([
			PLAN_CODE.FREE,
			PLAN_CODE.PRO,
			PLAN_CODE.PRO_ANNUAL,
		]);
	});
});

describe("trialPlanFor", () => {
	it("finds the first plan offering a trial", (): void => {
		expect(trialPlanFor(FREE_SUMMARY, [ANNUAL_PLAN, PRO_PLAN, FREE_PLAN])).toBe(
			PRO_PLAN,
		);
	});

	it("returns null when no trial can start", (): void => {
		expect(trialPlanFor(PRO_ACTIVE, [PRO_PLAN])).toBeNull();
	});
});
