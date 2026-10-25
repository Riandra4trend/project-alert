import { COMPENSATION_PERIOD, QUALITY_ISSUE } from "@app/schemas";
import { describe, expect, it } from "vitest";
import { annualizeSalary } from "#/source/domain/normalization/annualize.ts";
import {
	EMPTY_COMPENSATION,
	periodFromLabel,
	structuredCompensation,
} from "#/source/domain/normalization/compensation.ts";
import {
	parseCompensationText,
	resolveCompensation,
} from "#/source/domain/normalization/compensation-text.ts";

describe("parseCompensationText", () => {
	it("parses a dollar k range without guessing the currency", (): void => {
		expect(parseCompensationText("$80k - $100k")).toEqual({
			compensation: {
				min: 80000,
				max: 100000,
				currency: null,
				period: COMPENSATION_PERIOD.UNKNOWN,
				text: "$80k - $100k",
			},
			issues: [],
		});
		expect(parseCompensationText("70K-80K").compensation).toMatchObject({
			min: 70000,
			max: 80000,
			currency: null,
		});
	});

	it("reads ISO codes, grouping and explicit periods", (): void => {
		expect(
			parseCompensationText("EUR 50,000-70,000 per year").compensation,
		).toMatchObject({
			min: 50000,
			max: 70000,
			currency: "EUR",
			period: COMPENSATION_PERIOD.YEAR,
		});
		expect(parseCompensationText("\u00a345k-55k").compensation.currency).toBe(
			"GBP",
		);
		expect(parseCompensationText("$35,3k- $52k").compensation).toMatchObject({
			min: 35300,
			max: 52000,
		});
	});

	it("reads hourly, project and implied thousands", (): void => {
		expect(parseCompensationText("$40-60/hr").compensation).toMatchObject({
			min: 40,
			max: 60,
			period: COMPENSATION_PERIOD.HOUR,
		});
		expect(parseCompensationText("$1000 per task").compensation).toMatchObject({
			min: 1000,
			max: 1000,
			period: COMPENSATION_PERIOD.PROJECT,
		});
		expect(parseCompensationText("$80-100k").compensation).toMatchObject({
			min: 80000,
			max: 100000,
		});
		expect(
			parseCompensationText("$181K base + 15% bonus").compensation,
		).toMatchObject({
			min: 181000,
			max: 181000,
			period: COMPENSATION_PERIOD.YEAR,
		});
	});

	it("keeps unparseable text and flags it", (): void => {
		expect(parseCompensationText("Competitive")).toEqual({
			compensation: { ...EMPTY_COMPENSATION, text: "Competitive" },
			issues: [QUALITY_ISSUE.COMPENSATION_UNPARSED],
		});
		expect(parseCompensationText(null)).toEqual({
			compensation: EMPTY_COMPENSATION,
			issues: [],
		});
	});

	it("flags implausible values", (): void => {
		expect(parseCompensationText("$5000/hr").issues).toEqual([
			QUALITY_ISSUE.COMPENSATION_IMPLAUSIBLE,
		]);
		expect(parseCompensationText("$100k - $50k").issues).toEqual([
			QUALITY_ISSUE.COMPENSATION_IMPLAUSIBLE,
		]);
	});
});

describe("structured compensation", () => {
	it("prefers structured values and treats zero as unknown", (): void => {
		const result = resolveCompensation({
			min: 0,
			max: 120000,
			currency: "usd",
			period: COMPENSATION_PERIOD.YEAR,
			text: "$1 - $2",
		});
		expect(result.compensation).toEqual({
			min: null,
			max: 120000,
			currency: "USD",
			period: COMPENSATION_PERIOD.YEAR,
			text: "$1 - $2",
		});
	});

	it("falls back to free text when no amount is structured", (): void => {
		expect(
			resolveCompensation({ ...EMPTY_COMPENSATION, text: "$40-60/hr" })
				.compensation.min,
		).toBe(40);
	});

	it("drops invalid currency codes and flags implausible amounts", (): void => {
		const result = structuredCompensation({
			min: 2,
			max: 3,
			currency: "dollars",
			period: COMPENSATION_PERIOD.YEAR,
			text: null,
		});
		expect(result.compensation.currency).toBeNull();
		expect(result.issues).toEqual([QUALITY_ISSUE.COMPENSATION_IMPLAUSIBLE]);
	});

	it("maps period labels", (): void => {
		expect(periodFromLabel("hourly")).toBe(COMPENSATION_PERIOD.HOUR);
		expect(periodFromLabel("Daily")).toBe(COMPENSATION_PERIOD.DAY);
		expect(periodFromLabel("weekly")).toBe(COMPENSATION_PERIOD.WEEK);
		expect(periodFromLabel("monthly")).toBe(COMPENSATION_PERIOD.MONTH);
		expect(periodFromLabel("yearly")).toBe(COMPENSATION_PERIOD.YEAR);
		expect(periodFromLabel("annual")).toBe(COMPENSATION_PERIOD.YEAR);
		expect(periodFromLabel("fixed")).toBe(COMPENSATION_PERIOD.PROJECT);
		expect(periodFromLabel("fortnightly")).toBe(COMPENSATION_PERIOD.UNKNOWN);
		expect(periodFromLabel(null)).toBe(COMPENSATION_PERIOD.UNKNOWN);
	});
});

describe("annualizeSalary", () => {
	it.each([
		[COMPENSATION_PERIOD.HOUR, 2080],
		[COMPENSATION_PERIOD.DAY, 260],
		[COMPENSATION_PERIOD.WEEK, 52],
		[COMPENSATION_PERIOD.MONTH, 12],
		[COMPENSATION_PERIOD.YEAR, 1],
	])("multiplies %s by %d", (period, factor): void => {
		expect(
			annualizeSalary({ ...EMPTY_COMPENSATION, min: 10, max: 20, period }),
		).toEqual({ min: 10 * factor, max: 20 * factor });
	});

	it("does not annualize project or unknown periods", (): void => {
		expect(
			annualizeSalary({
				...EMPTY_COMPENSATION,
				min: 10,
				period: COMPENSATION_PERIOD.PROJECT,
			}),
		).toEqual({ min: null, max: null });
		expect(annualizeSalary({ ...EMPTY_COMPENSATION, min: 10 })).toEqual({
			min: null,
			max: null,
		});
	});
});
