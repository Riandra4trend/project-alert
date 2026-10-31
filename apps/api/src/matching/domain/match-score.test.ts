import {
	CURRENCY,
	ELIGIBILITY_SCOPE,
	MATCH_REASON_KIND,
	MATCH_REASON_VALUES_MAX,
	OPPORTUNITY_CATEGORY,
	OPPORTUNITY_TYPE,
	REGION,
	REMOTE_TYPE,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	JOB,
	jobWith,
	NOW,
	PROFILE,
	PROJECT,
	profileWith,
} from "#/matching/domain/match-fixtures.test-support.ts";
import { matchScore } from "#/matching/domain/match-score.ts";
import { MATCH_REJECTION } from "#/matching/domain/match-subject.ts";

const MANY_SKILLS = [
	"typescript",
	"node_js",
	"postgresql",
	"react",
	"python",
	"go",
	"docker",
	"kubernetes",
];

describe("matchScore", () => {
	it("scores the baseline pair with labelled reasons and missing skills", (): void => {
		const result = matchScore(PROFILE, JOB, NOW);

		expect(result).toEqual({
			eligible: true,
			score: 65,
			reasons: [
				{
					kind: MATCH_REASON_KIND.SKILLS,
					values: ["TypeScript", "Node.js", "PostgreSQL"],
					points: 30,
				},
				{
					kind: MATCH_REASON_KIND.TITLE,
					values: ["backend", "engineer"],
					points: 20,
				},
				{
					kind: MATCH_REASON_KIND.SENIORITY,
					values: ["Senior"],
					points: 10,
				},
				{ kind: MATCH_REASON_KIND.FRESHNESS, values: ["New"], points: 5 },
			],
			missingSkills: ["AWS"],
		});
	});

	it("is deterministic for identical inputs", (): void => {
		expect(matchScore(PROFILE, JOB, NOW)).toEqual(
			matchScore(PROFILE, JOB, NOW),
		);
	});

	it("applies the profile threshold", (): void => {
		const atScore = profileWith({}, {}, { matchThreshold: 65 });
		const aboveScore = profileWith({}, {}, { matchThreshold: 66 });

		expect(matchScore(atScore, JOB, NOW).eligible).toBe(true);
		expect(matchScore(aboveScore, JOB, NOW)).toMatchObject({
			eligible: false,
			rejection: MATCH_REJECTION.BELOW_THRESHOLD,
			score: 65,
		});
	});

	it("rejects hard constraints regardless of score", (): void => {
		const profile = profileWith(
			{},
			{},
			{ opportunityTypes: [OPPORTUNITY_TYPE.JOB], matchThreshold: 0 },
		);

		expect(matchScore(profile, PROJECT, NOW)).toEqual({
			eligible: false,
			rejection: MATCH_REJECTION.OPPORTUNITY_TYPE,
			score: 0,
			reasons: [],
			missingSkills: [],
		});
	});

	it("normalizes skill overlap by at most five opportunity skills", (): void => {
		const profile = profileWith(
			{},
			{},
			{ skills: ["typescript", "node_js", "postgresql", "react", "python"] },
		);
		const full = matchScore(profile, jobWith({ skills: MANY_SKILLS }), NOW);
		const partial = matchScore(PROFILE, jobWith({ skills: MANY_SKILLS }), NOW);

		expect(full.reasons[0]).toMatchObject({
			kind: MATCH_REASON_KIND.SKILLS,
			points: 40,
		});
		expect(full.reasons[0]?.values).toHaveLength(MATCH_REASON_VALUES_MAX);
		expect(partial.reasons[0]).toMatchObject({ points: 24 });
		expect(partial.missingSkills).toEqual([
			"React",
			"Python",
			"Go",
			"Docker",
			"Kubernetes",
		]);
	});

	it("counts skills mentioned in the text at half value when none are listed", (): void => {
		const result = matchScore(PROFILE, jobWith({ skills: [] }), NOW);

		expect(result.reasons[0]).toEqual({
			kind: MATCH_REASON_KIND.SKILLS,
			values: ["TypeScript", "Node.js", "PostgreSQL"],
			points: 20,
		});
		expect(result.missingSkills).toEqual([]);
	});

	it("reaches 100 when every component is met", (): void => {
		const profile = profileWith(
			{ minAnnualSalary: 100_000, salaryCurrency: CURRENCY.USD },
			{
				keywords: ["typescript", "services"],
				categories: [OPPORTUNITY_CATEGORY.SOFTWARE_DEVELOPMENT],
				remotePreference: REMOTE_TYPE.REMOTE,
				preferredRegions: [REGION.WORLDWIDE],
			},
			{ skills: ["typescript", "node_js", "postgresql", "aws"] },
		);
		const result = matchScore(
			profile,
			jobWith({ eligibilityScope: ELIGIBILITY_SCOPE.WORLDWIDE }),
			NOW,
		);

		expect(result.score).toBe(100);
	});
});
