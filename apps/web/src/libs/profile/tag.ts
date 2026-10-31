import { PROFILE_LIMIT } from "@app/schemas";
import { A, S } from "@mobily/ts-belt";
import { match } from "ts-pattern";
import { isAtCap } from "#/libs/profile/capped-list.ts";

export const TAG_ISSUE = {
	EMPTY: "empty",
	TOO_LONG: "too_long",
	DUPLICATE: "duplicate",
	LIMIT: "limit",
	TAXONOMY: "taxonomy",
} as const;
export type TTagIssue = (typeof TAG_ISSUE)[keyof typeof TAG_ISSUE];

export type TTagRule = {
	maxItems: number;
	maxLength: number;
};

export const KEYWORD_RULE: TTagRule = {
	maxItems: PROFILE_LIMIT.KEYWORDS_MAX,
	maxLength: PROFILE_LIMIT.KEYWORD_MAX_LENGTH,
};

const WHITESPACE = /\s+/g;
const SPACE = " ";

export const normalizeTag = (text: string): string =>
	S.toLowerCase(S.replaceByRe(S.trim(text), WHITESPACE, SPACE));

export const tagIssue = (
	list: readonly string[],
	tag: string,
	rule: TTagRule,
): TTagIssue | null =>
	match({
		empty: S.isEmpty(tag),
		tooLong: S.length(tag) > rule.maxLength,
		duplicate: A.includes(list, tag),
		full: isAtCap(list, rule.maxItems),
	})
		.with({ empty: true }, () => TAG_ISSUE.EMPTY)
		.with({ tooLong: true }, () => TAG_ISSUE.TOO_LONG)
		.with({ duplicate: true }, () => TAG_ISSUE.DUPLICATE)
		.with({ full: true }, () => TAG_ISSUE.LIMIT)
		.otherwise(() => null);

export const addTag = (
	list: readonly string[],
	raw: string,
	rule: TTagRule,
): readonly string[] => {
	const tag = normalizeTag(raw);
	return tagIssue(list, tag, rule) === null ? A.append(list, tag) : list;
};

export const dedupeTags = (list: readonly string[]): readonly string[] =>
	A.uniq(A.reject(A.map(list, normalizeTag), S.isEmpty));
