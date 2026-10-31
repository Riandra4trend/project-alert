import {
	COUNTRY_ALIASES,
	COUNTRY_NAME,
	SKILL_ALIASES,
	SKILL_LABEL,
} from "@app/schemas";
import { A, D, S } from "@mobily/ts-belt";
import {
	labelOptions,
	type TOption,
} from "#/libs/opportunity/filter-options.ts";
import { normalizeTag } from "#/libs/profile/tag.ts";

export type TAliasMap = Readonly<Partial<Record<string, readonly string[]>>>;

export const SEARCH_LIMIT = 8;

const PREFIX_RANK = 0;
const CONTAINS_RANK = 1;

export const SKILL_OPTIONS: readonly TOption[] = labelOptions(SKILL_LABEL, []);

export const COUNTRY_OPTIONS: readonly TOption[] = A.sortBy(
	labelOptions(COUNTRY_NAME, []),
	(option) => option.label,
);

export const optionTerms = (
	option: TOption,
	aliases: TAliasMap,
): readonly string[] => [
	S.toLowerCase(option.label),
	S.toLowerCase(option.value),
	...(D.get(aliases, option.value) ?? []),
];

const rankOf = (terms: readonly string[], query: string): number =>
	A.some(terms, (term) => S.startsWith(term, query))
		? PREFIX_RANK
		: CONTAINS_RANK;

export const searchOptions = (
	options: readonly TOption[],
	aliases: TAliasMap,
	query: string,
	selected: readonly string[],
	limit: number,
): readonly TOption[] => {
	const normalized = normalizeTag(query);
	const matches = A.filter(
		options,
		(option) =>
			!S.isEmpty(normalized) &&
			!A.includes(selected, option.value) &&
			A.some(optionTerms(option, aliases), (term) =>
				S.includes(term, normalized),
			),
	);
	return A.take(
		A.sortBy(matches, (option) =>
			rankOf(optionTerms(option, aliases), normalized),
		),
		limit,
	);
};

export const searchSkills = (
	query: string,
	selected: readonly string[],
	limit: number = SEARCH_LIMIT,
): readonly TOption[] =>
	searchOptions(SKILL_OPTIONS, SKILL_ALIASES, query, selected, limit);

export const searchCountries = (
	query: string,
	selected: readonly string[],
	limit: number = SEARCH_LIMIT,
): readonly TOption[] =>
	searchOptions(COUNTRY_OPTIONS, COUNTRY_ALIASES, query, selected, limit);
