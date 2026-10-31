import {
	COMPENSATION_PERIOD,
	DATA_QUALITY,
	ELIGIBILITY_SCOPE,
	EMPLOYMENT_TYPE,
	FRESHNESS,
	MATCH_REASON_KIND,
	OPPORTUNITY_STATUS,
	OPPORTUNITY_TYPE,
	REMOTE_TYPE,
	SENIORITY,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import { toMatchDto } from "#/matching/application/to-match-dto.ts";
import {
	DAY_MS,
	HOUR_MS,
	NOW,
} from "#/matching/domain/match-fixtures.test-support.ts";
import type {
	TMatchedOpportunityRow,
	TMatchListRow,
} from "#/matching/domain/match-repository.ts";

const OPPORTUNITY: TMatchedOpportunityRow = {
	id: "11111111-1111-4111-8111-111111111111",
	type: OPPORTUNITY_TYPE.JOB,
	title: "Senior Backend Engineer",
	organizationName: "Example Labs",
	sourceId: "board",
	sourceName: "Board",
	canonicalUrl: "https://jobs.example.com/1",
	applyUrl: null,
	publishedAt: new Date(NOW.getTime() - HOUR_MS),
	firstSeenAt: NOW,
	lastSeenAt: NOW,
	remoteType: REMOTE_TYPE.REMOTE,
	locationText: null,
	eligibilityScope: ELIGIBILITY_SCOPE.UNKNOWN,
	eligibleCountries: [],
	eligibleRegions: [],
	eligibilityText: null,
	skills: ["typescript"],
	category: null,
	seniority: SENIORITY.SENIOR,
	compensationMin: null,
	compensationMax: null,
	compensationCurrency: null,
	compensationPeriod: COMPENSATION_PERIOD.UNKNOWN,
	compensationText: null,
	employmentType: EMPLOYMENT_TYPE.FULL_TIME,
	pricingModel: null,
	status: OPPORTUNITY_STATUS.ACTIVE,
	qualityStatus: DATA_QUALITY.COMPLETE,
	descriptionText: "  Build\n\n services   with TypeScript.  ",
	saved: true,
};

const ROW: TMatchListRow = {
	id: "66666666-6666-4666-8666-666666666666",
	score: 70,
	reasons: [
		{ kind: MATCH_REASON_KIND.SKILLS, values: ["TypeScript"], points: 40 },
	],
	missingSkills: ["AWS"],
	feedback: null,
	createdAt: NOW,
	opportunity: OPPORTUNITY,
};

const freshnessAt = (publishedAt: Date | null): string =>
	toMatchDto(
		{ ...ROW, opportunity: { ...OPPORTUNITY, publishedAt } },
		NOW,
		true,
	).opportunity.freshness;

describe("toMatchDto", () => {
	it("maps the match and its opportunity summary", (): void => {
		const dto = toMatchDto(ROW, NOW, true);

		expect(dto).toMatchObject({
			id: ROW.id,
			score: 70,
			reasons: ROW.reasons,
			missingSkills: ["AWS"],
			createdAt: NOW.toISOString(),
			opportunity: {
				sourceName: "Board",
				saved: true,
				snippet: "Build services with TypeScript.",
				freshness: FRESHNESS.NEW,
				eligibility: { scope: ELIGIBILITY_SCOPE.UNKNOWN, countries: [] },
				compensation: { period: COMPENSATION_PERIOD.UNKNOWN, min: null },
			},
		});
	});

	it("hides explanations when the plan does not include them", (): void => {
		const dto = toMatchDto(ROW, NOW, false);

		expect(dto.reasons).toEqual([]);
		expect(dto.missingSkills).toEqual([]);
	});

	it("derives freshness from the publication date only", (): void => {
		expect(freshnessAt(new Date(NOW.getTime() - 2 * DAY_MS))).toBe(
			FRESHNESS.RECENT,
		);
		expect(freshnessAt(new Date(NOW.getTime() - 8 * DAY_MS))).toBe(
			FRESHNESS.OLDER,
		);
		expect(freshnessAt(null)).toBe(FRESHNESS.UNKNOWN);
	});
});
