import { OPPORTUNITY_TYPE, type TCareerProfileFields } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	ALERT_SCOPE,
	scopeIncludesJobs,
	scopeIncludesProjects,
	scopeOfTypes,
	typesOfScope,
} from "#/libs/profile/alert-scope.ts";
import {
	COMPLETENESS_TIP,
	completenessTip,
} from "#/libs/profile/completeness-tip.ts";
import {
	presetOfThreshold,
	THRESHOLD_CUSTOM,
	THRESHOLD_PRESET,
	thresholdChoiceOf,
	thresholdLabel,
	thresholdOfChoice,
} from "#/libs/profile/match-threshold.ts";
import { EMPTY_PROFILE } from "#/libs/profile/__tests__/profile-fixture.ts";

const JOB = OPPORTUNITY_TYPE.JOB;
const PROJECT = OPPORTUNITY_TYPE.FREELANCE_PROJECT;

describe("alert scope", () => {
	it("derives the scope from opportunity types", (): void => {
		expect(scopeOfTypes([JOB])).toBe(ALERT_SCOPE.JOBS);
		expect(scopeOfTypes([PROJECT])).toBe(ALERT_SCOPE.PROJECTS);
		expect(scopeOfTypes([JOB, PROJECT])).toBe(ALERT_SCOPE.BOTH);
		expect(scopeOfTypes([])).toBe(ALERT_SCOPE.BOTH);
	});

	it("maps the scope back to types", (): void => {
		expect(typesOfScope(ALERT_SCOPE.JOBS)).toEqual([JOB]);
		expect(typesOfScope(ALERT_SCOPE.PROJECTS)).toEqual([PROJECT]);
		expect(typesOfScope(ALERT_SCOPE.BOTH)).toEqual([JOB, PROJECT]);
	});

	it("tells which field groups apply", (): void => {
		expect(scopeIncludesJobs(ALERT_SCOPE.JOBS)).toBe(true);
		expect(scopeIncludesJobs(ALERT_SCOPE.PROJECTS)).toBe(false);
		expect(scopeIncludesProjects(ALERT_SCOPE.BOTH)).toBe(true);
		expect(scopeIncludesProjects(ALERT_SCOPE.JOBS)).toBe(false);
	});
});

describe("match threshold", () => {
	it("looks up presets", (): void => {
		expect(presetOfThreshold(40)).toBe(THRESHOLD_PRESET.BROAD);
		expect(presetOfThreshold(50)).toBe(THRESHOLD_PRESET.BALANCED);
		expect(presetOfThreshold(70)).toBe(THRESHOLD_PRESET.STRICT);
		expect(presetOfThreshold(63)).toBeNull();
	});

	it("maps values and choices", (): void => {
		expect(thresholdChoiceOf(70)).toBe(THRESHOLD_PRESET.STRICT);
		expect(thresholdChoiceOf(63)).toBe(THRESHOLD_CUSTOM);
		expect(thresholdOfChoice(THRESHOLD_PRESET.BROAD, 63)).toBe(40);
		expect(thresholdOfChoice(THRESHOLD_CUSTOM, 63)).toBe(63);
	});

	it("labels a value", (): void => {
		expect(thresholdLabel("Custom", 63)).toBe("Custom (63)");
	});
});

describe("completenessTip", () => {
	const filled: TCareerProfileFields = {
		...EMPTY_PROFILE,
		headline: "Dev",
		summary: "Builds things",
		skills: ["a", "b", "c", "d", "e"],
		seniority: "senior",
		yearsExperience: 5,
		requirements: {
			...EMPTY_PROFILE.requirements,
			remoteOnly: true,
			minHourlyRate: 50,
		},
		preferences: {
			...EMPTY_PROFILE.preferences,
			categories: ["software_development"],
			keywords: ["react"],
			preferredRegions: ["europe"],
		},
	};

	it("starts with skills on an empty profile", (): void => {
		expect(completenessTip(EMPTY_PROFILE)).toBe(COMPLETENESS_TIP.SKILLS);
	});

	it("walks down to the next missing piece", (): void => {
		expect(completenessTip({ ...filled, headline: null })).toBe(
			COMPLETENESS_TIP.HEADLINE,
		);
		expect(completenessTip({ ...filled, yearsExperience: null })).toBe(
			COMPLETENESS_TIP.EXPERIENCE,
		);
		expect(
			completenessTip({
				...filled,
				requirements: { ...filled.requirements, minHourlyRate: null },
			}),
		).toBe(COMPLETENESS_TIP.COMPENSATION);
		expect(
			completenessTip({
				...filled,
				preferences: { ...filled.preferences, preferredRegions: [] },
			}),
		).toBe(COMPLETENESS_TIP.WORK_SETUP);
	});

	it("returns null for a complete profile", (): void => {
		expect(completenessTip(filled)).toBeNull();
	});
});
