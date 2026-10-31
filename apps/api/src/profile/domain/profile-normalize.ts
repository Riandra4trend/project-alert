import { A, D, pipe } from "@mobily/ts-belt";
import {
	isSkillKey,
	SKILL_ALIASES,
	type TCareerProfileFields,
	type TSkillKey,
} from "@app/schemas";
import { match } from "ts-pattern";

const WHITESPACE_RUN = /\s+/g;
const KEY_SEPARATOR_RUN = /[\s-]+/g;
const SPACE = " ";
const KEY_SEPARATOR = "_";

const ALIAS_TO_KEY: ReadonlyMap<string, TSkillKey> = new Map(
	A.concatMany(
		A.map(
			D.keys(SKILL_ALIASES) as readonly TSkillKey[],
			(key): ReadonlyArray<readonly [string, TSkillKey]> =>
				A.map(
					SKILL_ALIASES[key] ?? [],
					(alias): readonly [string, TSkillKey] => [alias, key],
				),
		),
	),
);

export const skillNormalize = (raw: string): string => {
	const text = raw.trim().toLowerCase().replace(WHITESPACE_RUN, SPACE);
	const underscored = text.replace(KEY_SEPARATOR_RUN, KEY_SEPARATOR);

	return match(text)
		.when(isSkillKey, (key): string => key)
		.otherwise((): string =>
			match(underscored)
				.when(isSkillKey, (key): string => key)
				.otherwise((): string => ALIAS_TO_KEY.get(text) ?? text),
		);
};

export const skillsNormalize = (skills: readonly string[]): readonly string[] =>
	pipe(
		A.map(skills, skillNormalize),
		A.filter((skill): boolean => skill.length > 0),
		A.uniq,
	);

const unique = <TValue>(values: readonly TValue[]): TValue[] => [
	...A.uniq(values),
];

const blankAsNull = (text: string | null): string | null =>
	text === null || text.trim().length === 0 ? null : text.trim();

export const profileFieldsNormalize = (
	fields: TCareerProfileFields,
): TCareerProfileFields => ({
	...fields,
	headline: blankAsNull(fields.headline),
	summary: blankAsNull(fields.summary),
	skills: [...skillsNormalize(fields.skills)],
	opportunityTypes: unique(fields.opportunityTypes),
	requirements: {
		...fields.requirements,
		eligibleCountries: unique(fields.requirements.eligibleCountries),
		employmentTypes: unique(fields.requirements.employmentTypes),
		pricingModels: unique(fields.requirements.pricingModels),
		excludedKeywords: unique(fields.requirements.excludedKeywords),
	},
	preferences: {
		...fields.preferences,
		preferredCountries: unique(fields.preferences.preferredCountries),
		preferredRegions: unique(fields.preferences.preferredRegions),
		categories: unique(fields.preferences.categories),
		industries: unique(fields.preferences.industries),
		keywords: unique(fields.preferences.keywords),
	},
});
