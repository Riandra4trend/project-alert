import { formatDateTime } from "@app/format";
import {
	EMPLOYMENT_TYPE_LABEL,
	OPPORTUNITY_UI_MESSAGE,
	PRICING_MODEL_LABEL,
} from "@app/messages";
import { EMPLOYMENT_TYPE, PRICING_MODEL, VISA_SPONSORSHIP } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import {
	jobFacts,
	projectFacts,
	type TFact,
} from "#/libs/opportunity/detail-facts.ts";
import {
	jobDetail,
	projectDetail,
	SEEN_AT,
} from "#/libs/opportunity/__tests__/opportunity-fixture.ts";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;
const NOT_SPECIFIED = OPPORTUNITY_UI_MESSAGE.NOT_SPECIFIED;

const values = (facts: readonly TFact[]): readonly string[] =>
	A.map(facts, (fact) => fact.value);

describe("job facts", () => {
	it("says not specified for every unknown job field", (): void => {
		const facts = jobFacts(jobDetail({}), null);
		expect(values(facts)).toEqual([
			NOT_SPECIFIED,
			NOT_SPECIFIED,
			NOT_SPECIFIED,
			NOT_SPECIFIED,
		]);
		expect(A.every(facts, (fact) => !fact.known)).toBe(true);
	});

	it("formats known job fields", (): void => {
		const facts = jobFacts(
			jobDetail({
				employmentType: EMPLOYMENT_TYPE.FULL_TIME,
				salaryAnnualMin: 90_000,
				salaryAnnualMax: 120_000,
				visaSponsorship: VISA_SPONSORSHIP.YES,
				workAuthorization: "EU work permit",
			}),
			"EUR",
		);
		expect(values(facts)).toEqual([
			EMPLOYMENT_TYPE_LABEL.full_time,
			"€90,000 - €120,000",
			DETAIL.VISA_YES,
			"EU work permit",
		]);
		expect(
			jobFacts(jobDetail({ visaSponsorship: VISA_SPONSORSHIP.NO }), null)[2]
				?.value,
		).toBe(DETAIL.VISA_NO);
	});
});

describe("project facts", () => {
	it("says not specified for every unknown project field", (): void => {
		const facts = projectFacts(projectDetail({}), null);
		expect(A.every(facts, (fact) => fact.value === NOT_SPECIFIED)).toBe(true);
	});

	it("formats known project fields", (): void => {
		const facts = projectFacts(
			projectDetail({
				pricingModel: PRICING_MODEL.HOURLY,
				budgetMin: 500,
				hourlyRateMin: 40,
				hourlyRateMax: 60,
				estimatedDuration: "1 to 3 months",
				workload: "Less than 30 hrs/week",
				engagementType: "Ongoing",
				clientCountry: "DE",
				clientRating: 4.85,
				clientVerified: true,
				proposalDeadline: SEEN_AT,
				bidCount: 12,
			}),
			"USD",
		);
		expect(values(facts)).toEqual([
			PRICING_MODEL_LABEL.hourly,
			`${OPPORTUNITY_UI_MESSAGE.FROM} $500`,
			"$40 - $60 per hour",
			"1 to 3 months",
			"Less than 30 hrs/week",
			"Ongoing",
			"Germany",
			"4.8",
			DETAIL.YES,
			formatDateTime(SEEN_AT),
			"12",
		]);
		expect(
			projectFacts(projectDetail({ clientVerified: false }), null)[8]?.value,
		).toBe(DETAIL.NO);
	});
});
