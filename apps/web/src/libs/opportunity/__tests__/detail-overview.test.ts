import { formatDateTime } from "@app/format";
import {
	CATEGORY_LABEL,
	INDUSTRY_LABEL,
	OPPORTUNITY_UI_MESSAGE,
	REGION_LABEL,
	REMOTE_TYPE_LABEL,
	SENIORITY_LABEL,
} from "@app/messages";
import {
	COMPENSATION_PERIOD,
	ELIGIBILITY_SCOPE,
	OPPORTUNITY_CATEGORY,
	INDUSTRY,
	REGION,
	REMOTE_TYPE,
	SENIORITY,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import {
	dateFacts,
	eligibilityView,
	overviewFacts,
} from "#/libs/opportunity/detail-overview.ts";
import {
	opportunityDetail,
	SEEN_AT,
} from "#/libs/opportunity/__tests__/opportunity-fixture.ts";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;
const NOT_SPECIFIED = OPPORTUNITY_UI_MESSAGE.NOT_SPECIFIED;

describe("overview facts", () => {
	it("marks unknown fields instead of guessing", (): void => {
		const facts = overviewFacts(opportunityDetail({}));
		expect(A.every(facts, (fact) => fact.value === NOT_SPECIFIED)).toBe(true);
	});

	it("labels known fields", (): void => {
		const facts = overviewFacts(
			opportunityDetail({
				compensation: {
					min: 100,
					max: null,
					currency: "USD",
					period: COMPENSATION_PERIOD.DAY,
					text: null,
				},
				locationText: "Berlin",
				remoteType: REMOTE_TYPE.HYBRID,
				seniority: SENIORITY.SENIOR,
				category: OPPORTUNITY_CATEGORY.DATA_AI,
				industry: INDUSTRY.FINANCE,
			}),
		);
		expect(A.map(facts, (fact) => fact.value)).toEqual([
			`${OPPORTUNITY_UI_MESSAGE.FROM} $100 per day`,
			"Berlin",
			REMOTE_TYPE_LABEL.hybrid,
			SENIORITY_LABEL.senior,
			CATEGORY_LABEL.data_ai,
			INDUSTRY_LABEL.finance,
		]);
	});
});

describe("date facts", () => {
	it("says when the source gave no publication date", (): void => {
		const facts = dateFacts(opportunityDetail({}));
		expect(facts[0]).toEqual({
			label: DETAIL.PUBLISHED,
			value: DETAIL.PUBLISHED_UNKNOWN,
			known: false,
		});
		expect(facts[3]?.value).toBe(NOT_SPECIFIED);
	});

	it("formats known dates", (): void => {
		const facts = dateFacts(
			opportunityDetail({ publishedAt: SEEN_AT, applicationDeadline: SEEN_AT }),
		);
		expect(A.map(facts, (fact) => fact.value)).toEqual([
			formatDateTime(SEEN_AT),
			formatDateTime(SEEN_AT),
			formatDateTime(SEEN_AT),
			formatDateTime(SEEN_AT),
		]);
	});
});

describe("eligibility view", () => {
	it("is honest about unknown eligibility", (): void => {
		expect(
			eligibilityView({
				scope: ELIGIBILITY_SCOPE.UNKNOWN,
				countries: [],
				regions: [],
				text: " ",
			}),
		).toEqual({
			summary: DETAIL.ELIGIBILITY_UNKNOWN,
			countries: [],
			regions: [],
			text: null,
		});
	});

	it("labels countries and regions", (): void => {
		expect(
			eligibilityView({
				scope: ELIGIBILITY_SCOPE.RESTRICTED,
				countries: ["DE", "XX"],
				regions: [REGION.EUROPE],
				text: "EU residents only",
			}),
		).toEqual({
			summary: null,
			countries: ["Germany", "XX"],
			regions: [REGION_LABEL.europe],
			text: "EU residents only",
		});
		expect(
			eligibilityView({
				scope: ELIGIBILITY_SCOPE.WORLDWIDE,
				countries: [],
				regions: [],
				text: null,
			}).summary,
		).toBe(DETAIL.ELIGIBILITY_WORLDWIDE);
	});
});
