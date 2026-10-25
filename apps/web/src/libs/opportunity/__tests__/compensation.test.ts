import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { COMPENSATION_PERIOD, type TCompensation } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	compensationLabel,
	formatAmount,
	formatAmountRange,
	formatCompensation,
} from "#/libs/opportunity/compensation.ts";

const compensation = (patch: Partial<TCompensation>): TCompensation => ({
	min: null,
	max: null,
	currency: null,
	period: COMPENSATION_PERIOD.UNKNOWN,
	text: null,
	...patch,
});

describe("compensation formatting", () => {
	it("formats an amount with and without a currency", (): void => {
		expect(formatAmount(50_000, "USD")).toBe("$50,000");
		expect(formatAmount(25.5, "EUR")).toBe("€25.5");
		expect(formatAmount(1_200, null)).toBe("1,200");
	});

	it("formats every shape of range", (): void => {
		expect(formatAmountRange(null, null, "USD")).toBe(null);
		expect(formatAmountRange(10, 10, "USD")).toBe("$10");
		expect(formatAmountRange(10, 20, "USD")).toBe("$10 - $20");
		expect(formatAmountRange(10, null, "USD")).toBe(
			`${OPPORTUNITY_UI_MESSAGE.FROM} $10`,
		);
		expect(formatAmountRange(null, 20, "USD")).toBe(
			`${OPPORTUNITY_UI_MESSAGE.UP_TO} $20`,
		);
	});

	it("adds the period when it is known", (): void => {
		expect(
			formatCompensation(
				compensation({
					min: 50_000,
					max: 70_000,
					currency: "USD",
					period: COMPENSATION_PERIOD.YEAR,
				}),
			),
		).toBe("$50,000 - $70,000 per year");
		expect(
			formatCompensation(compensation({ min: 500, currency: "GBP" })),
		).toBe(`${OPPORTUNITY_UI_MESSAGE.FROM} £500`);
	});

	it("falls back to the source text and then to not specified", (): void => {
		expect(formatCompensation(compensation({ text: " Competitive " }))).toBe(
			"Competitive",
		);
		expect(formatCompensation(compensation({ text: "  " }))).toBe(null);
		expect(compensationLabel(compensation({}))).toBe(
			OPPORTUNITY_UI_MESSAGE.COMPENSATION_UNKNOWN,
		);
		expect(compensationLabel(compensation({ max: 9, currency: "USD" }))).toBe(
			`${OPPORTUNITY_UI_MESSAGE.UP_TO} $9`,
		);
	});
});
