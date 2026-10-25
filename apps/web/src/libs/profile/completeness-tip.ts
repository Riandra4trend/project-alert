import type { TCareerProfileFields } from "@app/schemas";
import { A } from "@mobily/ts-belt";

export const COMPLETENESS_TIP = {
	SKILLS: "skills",
	HEADLINE: "headline",
	SUMMARY: "summary",
	SENIORITY: "seniority",
	LOCATION: "location",
	CATEGORIES: "categories",
	INTERESTS: "interests",
	WORK_SETUP: "work_setup",
	EXPERIENCE: "experience",
	COMPENSATION: "compensation",
} as const;
export type TCompletenessTip =
	(typeof COMPLETENESS_TIP)[keyof typeof COMPLETENESS_TIP];

export const SKILLS_FOR_FULL_SCORE = 5;

type TTipCheck = {
	tip: TCompletenessTip;
	missing: (fields: TCareerProfileFields) => boolean;
};

const TIP_CHECKS: readonly TTipCheck[] = [
	{
		tip: COMPLETENESS_TIP.SKILLS,
		missing: (fields): boolean =>
			A.length(fields.skills) < SKILLS_FOR_FULL_SCORE,
	},
	{
		tip: COMPLETENESS_TIP.HEADLINE,
		missing: (fields): boolean => fields.headline === null,
	},
	{
		tip: COMPLETENESS_TIP.SUMMARY,
		missing: (fields): boolean => fields.summary === null,
	},
	{
		tip: COMPLETENESS_TIP.SENIORITY,
		missing: (fields): boolean => fields.seniority === null,
	},
	{
		tip: COMPLETENESS_TIP.LOCATION,
		missing: (fields): boolean =>
			!fields.requirements.remoteOnly &&
			A.isEmpty(fields.requirements.eligibleCountries),
	},
	{
		tip: COMPLETENESS_TIP.CATEGORIES,
		missing: (fields): boolean => A.isEmpty(fields.preferences.categories),
	},
	{
		tip: COMPLETENESS_TIP.INTERESTS,
		missing: (fields): boolean =>
			A.isEmpty(fields.preferences.keywords) &&
			A.isEmpty(fields.preferences.industries),
	},
	{
		tip: COMPLETENESS_TIP.WORK_SETUP,
		missing: (fields): boolean =>
			fields.preferences.remotePreference === null &&
			A.isEmpty(fields.preferences.preferredCountries) &&
			A.isEmpty(fields.preferences.preferredRegions),
	},
	{
		tip: COMPLETENESS_TIP.EXPERIENCE,
		missing: (fields): boolean => fields.yearsExperience === null,
	},
	{
		tip: COMPLETENESS_TIP.COMPENSATION,
		missing: (fields): boolean =>
			fields.requirements.minAnnualSalary === null &&
			fields.requirements.minProjectBudget === null &&
			fields.requirements.minHourlyRate === null,
	},
];

export const completenessTip = (
	fields: TCareerProfileFields,
): TCompletenessTip | null =>
	A.find(TIP_CHECKS, (check) => check.missing(fields))?.tip ?? null;
