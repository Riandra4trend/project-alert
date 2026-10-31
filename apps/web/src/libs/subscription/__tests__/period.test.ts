import { BILLING_UI_MESSAGE } from "@app/messages";
import { SUBSCRIPTION_STATUS } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	cancelNotice,
	dateOrNotSet,
	daysLeftLabel,
	trialDaysLeft,
} from "#/libs/subscription/period.ts";
import { summaryWith } from "#/libs/subscription/__tests__/fixtures.ts";

const NOW = new Date("2026-10-25T12:00:00.000Z");
const PERIOD_END = "2026-11-25T12:00:00.000Z";

describe("trialDaysLeft", () => {
	it("counts the days until the trial ends", (): void => {
		const trial = summaryWith({
			status: SUBSCRIPTION_STATUS.TRIALING,
			trialEndsAt: "2026-10-28T08:00:00.000Z",
		});
		expect(trialDaysLeft(trial, NOW)).toBe(3);
	});

	it("never goes below zero", (): void => {
		const ended = summaryWith({
			status: SUBSCRIPTION_STATUS.TRIALING,
			trialEndsAt: "2026-10-20T08:00:00.000Z",
		});
		expect(trialDaysLeft(ended, NOW)).toBe(0);
	});

	it("is null outside a trial", (): void => {
		const active = summaryWith({
			status: SUBSCRIPTION_STATUS.ACTIVE,
			trialEndsAt: "2026-10-28T08:00:00.000Z",
		});
		expect(trialDaysLeft(active, NOW)).toBeNull();
		expect(
			trialDaysLeft(summaryWith({ status: SUBSCRIPTION_STATUS.TRIALING }), NOW),
		).toBeNull();
	});
});

describe("daysLeftLabel", () => {
	it("uses the singular for one day", (): void => {
		expect(daysLeftLabel(1)).toBe(`1 ${BILLING_UI_MESSAGE.DAY_LEFT}`);
	});

	it("uses the plural otherwise", (): void => {
		expect(daysLeftLabel(5)).toBe(`5 ${BILLING_UI_MESSAGE.DAYS_LEFT}`);
		expect(daysLeftLabel(0)).toBe(`0 ${BILLING_UI_MESSAGE.DAYS_LEFT}`);
	});
});

describe("dateOrNotSet", () => {
	it("formats a date", (): void => {
		expect(dateOrNotSet(PERIOD_END)).toBe("Nov 25, 2026");
	});

	it("falls back when missing", (): void => {
		expect(dateOrNotSet(null)).toBe(BILLING_UI_MESSAGE.NOT_SET);
	});
});

describe("cancelNotice", () => {
	it("is null while the subscription renews", (): void => {
		expect(
			cancelNotice(summaryWith({ currentPeriodEnd: PERIOD_END })),
		).toBeNull();
	});

	it("names the end date when canceling", (): void => {
		expect(
			cancelNotice(
				summaryWith({ cancelAtPeriodEnd: true, currentPeriodEnd: PERIOD_END }),
			),
		).toBe(`${BILLING_UI_MESSAGE.CANCEL_NOTICE} Nov 25, 2026.`);
	});

	it("falls back without a period end", (): void => {
		expect(cancelNotice(summaryWith({ cancelAtPeriodEnd: true }))).toBe(
			BILLING_UI_MESSAGE.CANCEL_NOTICE_UNDATED,
		);
	});
});
