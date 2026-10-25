import { A } from "@mobily/ts-belt";
import type { TCareerProfileFields } from "@app/schemas";

type TCompletenessCheck = {
	weight: number;
	score: (fields: TCareerProfileFields) => number;
};

const FULL = 1;
const EMPTY = 0;
const SKILLS_FOR_FULL_SCORE = 5;
const PERCENT_MAX = 100;

const filled = (present: boolean): number => (present ? FULL : EMPTY);

const COMPLETENESS_CHECKS: readonly TCompletenessCheck[] = [
	{ weight: 10, score: (fields): number => filled(fields.headline !== null) },
	{ weight: 10, score: (fields): number => filled(fields.summary !== null) },
	{
		weight: 20,
		score: (fields): number =>
			Math.min(fields.skills.length, SKILLS_FOR_FULL_SCORE) /
			SKILLS_FOR_FULL_SCORE,
	},
	{ weight: 10, score: (fields): number => filled(fields.seniority !== null) },
	{
		weight: 5,
		score: (fields): number => filled(fields.yearsExperience !== null),
	},
	{
		weight: 10,
		score: (fields): number =>
			filled(
				fields.requirements.remoteOnly ||
					!A.isEmpty(fields.requirements.eligibleCountries),
			),
	},
	{
		weight: 5,
		score: (fields): number =>
			filled(
				fields.requirements.minAnnualSalary !== null ||
					fields.requirements.minProjectBudget !== null ||
					fields.requirements.minHourlyRate !== null,
			),
	},
	{
		weight: 10,
		score: (fields): number =>
			filled(!A.isEmpty(fields.preferences.categories)),
	},
	{
		weight: 10,
		score: (fields): number =>
			filled(
				!A.isEmpty(fields.preferences.keywords) ||
					!A.isEmpty(fields.preferences.industries),
			),
	},
	{
		weight: 10,
		score: (fields): number =>
			filled(
				fields.preferences.remotePreference !== null ||
					!A.isEmpty(fields.preferences.preferredCountries) ||
					!A.isEmpty(fields.preferences.preferredRegions),
			),
	},
];

export const profileCompleteness = (fields: TCareerProfileFields): number =>
	Math.min(
		PERCENT_MAX,
		Math.round(
			A.reduce(
				COMPLETENESS_CHECKS,
				0,
				(total, check): number => total + check.weight * check.score(fields),
			),
		),
	);
