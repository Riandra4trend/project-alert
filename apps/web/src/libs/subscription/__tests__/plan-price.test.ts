import { BILLING_UI_MESSAGE } from "@app/messages";
import { BILLING_INTERVAL } from "@app/schemas";
import { D } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import {
	formatPlanPrice,
	formatPriceCents,
	intervalLabel,
	trialOfferLabel,
} from "#/libs/subscription/plan-price.ts";
import {
	ANNUAL_PLAN,
	FREE_PLAN,
	PRO_PLAN,
} from "#/libs/subscription/__tests__/fixtures.ts";

describe("intervalLabel", () => {
	it("names every billing interval", (): void => {
		expect(intervalLabel(BILLING_INTERVAL.MONTH)).toBe("per month");
		expect(intervalLabel(BILLING_INTERVAL.YEAR)).toBe("per year");
		expect(intervalLabel(BILLING_INTERVAL.NONE)).toBe("");
	});
});

describe("formatPriceCents", () => {
	it("drops the fraction for whole amounts", (): void => {
		expect(formatPriceCents(1900, "USD")).toBe("$19");
	});

	it("keeps two fraction digits for cents", (): void => {
		expect(formatPriceCents(19050, "USD")).toBe("$190.50");
	});

	it("uses the plan currency", (): void => {
		expect(formatPriceCents(900, "EUR")).toBe("€9");
	});
});

describe("formatPlanPrice", () => {
	it("labels a zero price as free", (): void => {
		expect(formatPlanPrice(FREE_PLAN)).toBe(BILLING_UI_MESSAGE.PRICE_FREE);
	});

	it("adds the interval to a paid price", (): void => {
		expect(formatPlanPrice(PRO_PLAN)).toBe("$19 per month");
		expect(formatPlanPrice(ANNUAL_PLAN)).toBe("$190.50 per year");
	});

	it("shows only the amount for a one-off price", (): void => {
		expect(
			formatPlanPrice(D.merge(PRO_PLAN, { interval: BILLING_INTERVAL.NONE })),
		).toBe("$19");
	});
});

describe("trialOfferLabel", () => {
	it("describes a trial length", (): void => {
		expect(trialOfferLabel(14)).toBe("14-day free trial");
	});

	it("returns null without a trial", (): void => {
		expect(trialOfferLabel(0)).toBeNull();
	});
});
