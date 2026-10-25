import { SKILL_ALIASES, SKILL_LABEL, type TSkillKey } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import {
	HEADLINE_STOPWORDS,
	MATCH_TUNING,
} from "#/matching/domain/match-weights.ts";

const WORD_CHAR = /[\p{L}\p{N}]/u;
const HEADLINE_SEPARATOR = /[^\p{L}\p{N}+#.]+/u;
const KEY_SEPARATOR = /_/g;
const SPACE = " ";
const LINE_BREAK = "\n";
const NOT_FOUND = -1;

const SKILL_LABELS: Readonly<Record<string, string>> = SKILL_LABEL;
const SKILL_ALIAS_LIST: Readonly<Record<string, readonly string[]>> =
	SKILL_ALIASES as Readonly<Record<string, readonly string[]>>;

export const labelOf = (
	labels: Readonly<Record<string, string>>,
	key: string,
): string => labels[key] ?? key;

export const skillLabelOf = (key: string): string => labelOf(SKILL_LABELS, key);

const isWordChar = (char: string | undefined): boolean =>
	char !== undefined && WORD_CHAR.test(char);

const boundedAt = (haystack: string, at: number, length: number): boolean =>
	!isWordChar(haystack[at - 1]) && !isWordChar(haystack[at + length]);

const occursFrom = (
	haystack: string,
	needle: string,
	from: number,
): boolean => {
	const at = haystack.indexOf(needle, from);
	return at === NOT_FOUND
		? false
		: boundedAt(haystack, at, needle.length) ||
				occursFrom(haystack, needle, at + 1);
};

export const containsWord = (haystack: string, needle: string): boolean => {
	const term = needle.trim().toLowerCase();
	return term.length > 0 && occursFrom(haystack, term, 0);
};

export const textJoined = (parts: readonly (string | null)[]): string =>
	A.join(
		A.map(parts, (part): string => (part ?? SPACE).toLowerCase()),
		LINE_BREAK,
	);

export const skillTermsOf = (key: string): readonly string[] =>
	A.uniq(
		A.map(
			[
				skillLabelOf(key),
				key.replace(KEY_SEPARATOR, SPACE),
				...(SKILL_ALIAS_LIST[key as TSkillKey] ?? []),
			],
			(term): string => term.toLowerCase(),
		),
	);

export const skillMentioned = (haystack: string, key: string): boolean =>
	A.some(skillTermsOf(key), (term): boolean => containsWord(haystack, term));

export const headlineTermsOf = (headline: string | null): readonly string[] =>
	A.uniq(
		A.filter(
			(headline ?? SPACE).toLowerCase().split(HEADLINE_SEPARATOR),
			(term): boolean =>
				term.length >= MATCH_TUNING.HEADLINE_TERM_MIN_LENGTH &&
				!A.includes(HEADLINE_STOPWORDS, term),
		),
	);

export const lowerAll = (values: readonly string[]): readonly string[] =>
	A.map(values, (value): string => value.toLowerCase());
