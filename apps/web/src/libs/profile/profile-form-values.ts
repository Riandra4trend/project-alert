import {
	isCountryCode,
	REMOTE_TYPE,
	SENIORITY,
	type TCareerProfileFields,
	type TCareerProfileUpdateInput,
	type TCountryCode,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { scopeOfTypes, typesOfScope } from "#/libs/profile/alert-scope.ts";
import {
	numberText,
	parseNumberText,
	textOrNull,
} from "#/libs/profile/number-text.ts";
import type { TProfileFormValues } from "#/libs/profile/profile-form-schema.ts";
import { dedupeTags } from "#/libs/profile/tag.ts";

export const pickKey = <T extends string>(
	keys: readonly T[],
	value: string | null,
): T | null => A.find(keys, (key) => key === value) ?? null;

export const countryCodes = (values: readonly string[]): TCountryCode[] => [
	...A.filter(values, isCountryCode),
];

export const toFormValues = (
	profile: TCareerProfileFields,
): TProfileFormValues => ({
	headline: profile.headline ?? "",
	summary: profile.summary ?? "",
	skills: [...profile.skills],
	seniority: profile.seniority === SENIORITY.UNKNOWN ? null : profile.seniority,
	yearsExperience: numberText(profile.yearsExperience),
	alertScope: scopeOfTypes(profile.opportunityTypes),
	matchThreshold: profile.matchThreshold,
	requirements: {
		...profile.requirements,
		eligibleCountries: [...profile.requirements.eligibleCountries],
		employmentTypes: [...profile.requirements.employmentTypes],
		pricingModels: [...profile.requirements.pricingModels],
		minAnnualSalary: numberText(profile.requirements.minAnnualSalary),
		minProjectBudget: numberText(profile.requirements.minProjectBudget),
		minHourlyRate: numberText(profile.requirements.minHourlyRate),
		excludedKeywords: [...dedupeTags(profile.requirements.excludedKeywords)],
	},
	preferences: {
		...profile.preferences,
		preferredCountries: [...profile.preferences.preferredCountries],
		preferredRegions: [...profile.preferences.preferredRegions],
		remotePreference:
			profile.preferences.remotePreference === REMOTE_TYPE.UNKNOWN
				? null
				: profile.preferences.remotePreference,
		categories: [...profile.preferences.categories],
		industries: [...profile.preferences.industries],
		keywords: [...dedupeTags(profile.preferences.keywords)],
	},
});

export const toUpdateInput = (
	values: TProfileFormValues,
): TCareerProfileUpdateInput => ({
	headline: textOrNull(values.headline),
	summary: textOrNull(values.summary),
	skills: [...values.skills],
	seniority: values.seniority,
	yearsExperience: parseNumberText(values.yearsExperience),
	opportunityTypes: typesOfScope(values.alertScope),
	matchThreshold: values.matchThreshold,
	requirements: {
		...values.requirements,
		eligibleCountries: countryCodes(values.requirements.eligibleCountries),
		minAnnualSalary: parseNumberText(values.requirements.minAnnualSalary),
		minProjectBudget: parseNumberText(values.requirements.minProjectBudget),
		minHourlyRate: parseNumberText(values.requirements.minHourlyRate),
		excludedKeywords: [...dedupeTags(values.requirements.excludedKeywords)],
	},
	preferences: {
		...values.preferences,
		preferredCountries: countryCodes(values.preferences.preferredCountries),
		keywords: [...dedupeTags(values.preferences.keywords)],
	},
});
