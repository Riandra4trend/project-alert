import { BILLING_UI_MESSAGE } from "@app/messages";
import { SUBSCRIPTION_STATUS } from "@app/schemas";
import { A, D } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import {
	STATUS_TONE,
	subscriptionStatusLabel,
	subscriptionStatusTone,
} from "#/libs/subscription/status-label.ts";

describe("subscriptionStatusLabel", () => {
	it("labels a missing status as free", (): void => {
		expect(subscriptionStatusLabel(null)).toBe(BILLING_UI_MESSAGE.STATUS_FREE);
	});

	it("has a human label for every status", (): void => {
		A.forEach(D.values(SUBSCRIPTION_STATUS), (status) => {
			expect(subscriptionStatusLabel(status)).toBe(
				BILLING_UI_MESSAGE.STATUS_LABEL[status],
			);
			expect(subscriptionStatusLabel(status)).not.toBe(status);
		});
	});

	it("uses readable words", (): void => {
		expect(subscriptionStatusLabel(SUBSCRIPTION_STATUS.PAST_DUE)).toBe(
			"Payment overdue",
		);
		expect(subscriptionStatusLabel(SUBSCRIPTION_STATUS.TRIALING)).toBe(
			"Free trial",
		);
	});
});

describe("subscriptionStatusTone", () => {
	it("highlights live subscriptions", (): void => {
		expect(subscriptionStatusTone(SUBSCRIPTION_STATUS.ACTIVE)).toBe(
			STATUS_TONE.DEFAULT,
		);
		expect(subscriptionStatusTone(SUBSCRIPTION_STATUS.TRIALING)).toBe(
			STATUS_TONE.DEFAULT,
		);
	});

	it("outlines everything else", (): void => {
		expect(subscriptionStatusTone(null)).toBe(STATUS_TONE.OUTLINE);
		expect(subscriptionStatusTone(SUBSCRIPTION_STATUS.EXPIRED)).toBe(
			STATUS_TONE.OUTLINE,
		);
	});
});
