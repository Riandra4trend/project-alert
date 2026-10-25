import {
	CURRENCY,
	EMPLOYMENT_TYPE,
	PRICING_MODEL,
	REMOTE_TYPE,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import { matchRejectionOf } from "#/matching/domain/match-constraints.ts";
import {
	JOB,
	jobWith,
	PROJECT,
	PROJECT_FACTS,
	profileWith,
} from "#/matching/domain/match-fixtures.test-support.ts";
import {
	MATCH_REJECTION,
	type TMatchJobFacts,
} from "#/matching/domain/match-subject.ts";

const UNKNOWN_JOB_FACTS: TMatchJobFacts = {
	employmentType: EMPLOYMENT_TYPE.UNKNOWN,
	salaryAnnualMin: null,
	salaryAnnualMax: null,
};

describe("matchRejectionOf terms", () => {
	it("rejects a known employment type outside the listed ones", (): void => {
		const profile = profileWith({
			employmentTypes: [EMPLOYMENT_TYPE.CONTRACT],
		});
		expect(matchRejectionOf(profile, JOB)).toBe(
			MATCH_REJECTION.EMPLOYMENT_TYPE,
		);
		expect(
			matchRejectionOf(profile, jobWith({ job: UNKNOWN_JOB_FACTS })),
		).toBeUndefined();
	});

	it("rejects a known pricing model outside the listed ones", (): void => {
		const profile = profileWith({ pricingModels: [PRICING_MODEL.HOURLY] });
		expect(matchRejectionOf(profile, PROJECT)).toBe(
			MATCH_REJECTION.PRICING_MODEL,
		);
		expect(
			matchRejectionOf(profile, {
				...PROJECT,
				project: { ...PROJECT_FACTS, pricingModel: PRICING_MODEL.UNKNOWN },
			}),
		).toBeUndefined();
	});

	it("rejects a lower salary only in the same currency", (): void => {
		const wanted = { minAnnualSalary: 200_000, salaryCurrency: CURRENCY.USD };
		expect(matchRejectionOf(profileWith(wanted), JOB)).toBe(
			MATCH_REJECTION.SALARY,
		);
		expect(
			matchRejectionOf(
				profileWith(wanted),
				jobWith({ compensationCurrency: CURRENCY.EUR }),
			),
		).toBeUndefined();
		expect(
			matchRejectionOf(profileWith({ ...wanted, salaryCurrency: null }), JOB),
		).toBeUndefined();
		expect(
			matchRejectionOf(
				profileWith({ ...wanted, minAnnualSalary: 150_000 }),
				JOB,
			),
		).toBeUndefined();
	});

	it("rejects a lower project budget only in the same currency", (): void => {
		const budget = profileWith({
			minProjectBudget: 10_000,
			budgetCurrency: CURRENCY.USD,
		});
		expect(matchRejectionOf(budget, PROJECT)).toBe(
			MATCH_REJECTION.PROJECT_BUDGET,
		);
		expect(
			matchRejectionOf(budget, {
				...PROJECT,
				compensationCurrency: CURRENCY.EUR,
			}),
		).toBeUndefined();
	});

	it("rejects a lower hourly rate in the same currency", (): void => {
		const hourly = profileWith({
			minHourlyRate: 80,
			budgetCurrency: CURRENCY.USD,
		});
		const hourlyProject = {
			...PROJECT,
			project: {
				...PROJECT_FACTS,
				pricingModel: PRICING_MODEL.HOURLY,
				budgetMax: null,
				hourlyRateMax: 50,
			},
		};
		expect(matchRejectionOf(hourly, hourlyProject)).toBe(
			MATCH_REJECTION.HOURLY_RATE,
		);
		expect(matchRejectionOf(hourly, PROJECT)).toBeUndefined();
	});

	it("never rejects when the opportunity data is unknown", (): void => {
		const strict = profileWith({
			eligibleCountries: ["DE"],
			remoteOnly: true,
			employmentTypes: [EMPLOYMENT_TYPE.CONTRACT],
			minAnnualSalary: 500_000,
			salaryCurrency: CURRENCY.USD,
		});
		const unknown = jobWith({
			remoteType: REMOTE_TYPE.UNKNOWN,
			compensationCurrency: null,
			job: UNKNOWN_JOB_FACTS,
		});
		expect(matchRejectionOf(strict, unknown)).toBeUndefined();
	});
});
