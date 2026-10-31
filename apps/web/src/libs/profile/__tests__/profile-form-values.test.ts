import {
	CURRENCY,
	careerProfileUpdateInputSchema,
	OPPORTUNITY_TYPE,
	PROFILE_LIMIT,
	REMOTE_TYPE,
	SENIORITY,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import { ALERT_SCOPE } from "#/libs/profile/alert-scope.ts";
import {
	isAmountText,
	isYearsText,
	numberText,
	parseNumberText,
	textOrNull,
} from "#/libs/profile/number-text.ts";
import {
	profileFormSchema,
	tooLongMessage,
} from "#/libs/profile/profile-form-schema.ts";
import {
	countryCodes,
	pickKey,
	toFormValues,
	toUpdateInput,
} from "#/libs/profile/profile-form-values.ts";
import { EMPTY_PROFILE } from "#/libs/profile/__tests__/profile-fixture.ts";

describe("number text", () => {
	it("parses and prints optional numbers", (): void => {
		expect(parseNumberText(" ")).toBeNull();
		expect(parseNumberText(" 12.5 ")).toBe(12.5);
		expect(numberText(null)).toBe("");
		expect(numberText(7)).toBe("7");
	});

	it("validates amounts and years", (): void => {
		expect(isAmountText("")).toBe(true);
		expect(isAmountText("100.5")).toBe(true);
		expect(isAmountText("-1")).toBe(false);
		expect(isYearsText("")).toBe(true);
		expect(isYearsText(String(PROFILE_LIMIT.YEARS_MAX))).toBe(true);
		expect(isYearsText(String(PROFILE_LIMIT.YEARS_MAX + 1))).toBe(false);
		expect(isYearsText("2.5")).toBe(false);
	});

	it("turns blank text into null", (): void => {
		expect(textOrNull("  ")).toBeNull();
		expect(textOrNull(" Dev ")).toBe("Dev");
	});
});

describe("pickKey", () => {
	it("returns a known key or null", (): void => {
		const keys = [SENIORITY.JUNIOR, SENIORITY.SENIOR];
		expect(pickKey(keys, SENIORITY.SENIOR)).toBe(SENIORITY.SENIOR);
		expect(pickKey(keys, "other")).toBeNull();
		expect(pickKey(keys, null)).toBeNull();
	});

	it("keeps only known country codes", (): void => {
		expect(countryCodes(["DE", "XX"])).toEqual(["DE"]);
	});
});

describe("profile form mapping", () => {
	it("maps an empty profile to blank form values", (): void => {
		const values = toFormValues(EMPTY_PROFILE);
		expect(values.headline).toBe("");
		expect(values.yearsExperience).toBe("");
		expect(values.alertScope).toBe(ALERT_SCOPE.BOTH);
		expect(values.requirements.minAnnualSalary).toBe("");
		expect(profileFormSchema.safeParse(values).success).toBe(true);
	});

	it("drops unknown seniority and remote preference", (): void => {
		const values = toFormValues({
			...EMPTY_PROFILE,
			seniority: SENIORITY.UNKNOWN,
			preferences: {
				...EMPTY_PROFILE.preferences,
				remotePreference: REMOTE_TYPE.UNKNOWN,
			},
		});
		expect(values.seniority).toBeNull();
		expect(values.preferences.remotePreference).toBeNull();
		const kept = toFormValues({
			...EMPTY_PROFILE,
			seniority: SENIORITY.LEAD,
			preferences: {
				...EMPTY_PROFILE.preferences,
				remotePreference: REMOTE_TYPE.HYBRID,
			},
		});
		expect(kept.seniority).toBe(SENIORITY.LEAD);
		expect(kept.preferences.remotePreference).toBe(REMOTE_TYPE.HYBRID);
	});

	it("round trips a filled profile into a valid update input", (): void => {
		const values = toFormValues({
			...EMPTY_PROFILE,
			headline: "Dev",
			yearsExperience: 4,
			opportunityTypes: [OPPORTUNITY_TYPE.JOB],
			requirements: {
				...EMPTY_PROFILE.requirements,
				minAnnualSalary: 90_000,
				salaryCurrency: CURRENCY.EUR,
				excludedKeywords: ["Crypto", "crypto"],
			},
			preferences: { ...EMPTY_PROFILE.preferences, keywords: ["React"] },
		});
		const input = toUpdateInput({
			...values,
			summary: "  ",
			requirements: { ...values.requirements, minHourlyRate: "45" },
		});
		expect(input.headline).toBe("Dev");
		expect(input.summary).toBeNull();
		expect(input.yearsExperience).toBe(4);
		expect(input.opportunityTypes).toEqual([OPPORTUNITY_TYPE.JOB]);
		expect(input.requirements.minAnnualSalary).toBe(90_000);
		expect(input.requirements.minHourlyRate).toBe(45);
		expect(input.requirements.minProjectBudget).toBeNull();
		expect(input.requirements.excludedKeywords).toEqual(["crypto"]);
		expect(input.preferences.keywords).toEqual(["react"]);
		expect(careerProfileUpdateInputSchema.safeParse(input).success).toBe(true);
	});

	it("rejects invalid numbers and long text in the form schema", (): void => {
		const values = toFormValues(EMPTY_PROFILE);
		const result = profileFormSchema.safeParse({
			...values,
			headline: "x".repeat(PROFILE_LIMIT.HEADLINE_MAX + 1),
			yearsExperience: "abc",
		});
		expect(result.success).toBe(false);
		expect(tooLongMessage(10)).toContain("10");
	});
});
