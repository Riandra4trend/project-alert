import {
	PROFILE_LIMIT,
	SKILL_ALIASES,
	SKILL_CUSTOM_MAX,
	SKILL_LABEL,
	type TSkillKey,
} from "@app/schemas";
import { A, D, S } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";
import {
	normalizeTag,
	TAG_ISSUE,
	type TTagIssue,
	type TTagRule,
	tagIssue,
} from "#/libs/profile/tag.ts";

export const SKILL_RULE: TTagRule = {
	maxItems: PROFILE_LIMIT.SKILLS_MAX,
	maxLength: SKILL_CUSTOM_MAX,
};

const SKILL_KEYS: readonly TSkillKey[] = D.keys(SKILL_LABEL);

const namesOf = (key: TSkillKey): readonly string[] => [
	key,
	S.toLowerCase(SKILL_LABEL[key]),
	...(D.get(SKILL_ALIASES, key) ?? []),
];

export const exactSkillKey = (query: string): TSkillKey | null => {
	const normalized = normalizeTag(query);
	return (
		A.find(SKILL_KEYS, (key) => A.includes(namesOf(key), normalized)) ?? null
	);
};

export const customSkillIssue = (
	selected: readonly string[],
	query: string,
): TTagIssue | null =>
	match(exactSkillKey(query))
		.with(P.nullish, () => tagIssue(selected, normalizeTag(query), SKILL_RULE))
		.otherwise((key) =>
			A.includes(selected, key) ? TAG_ISSUE.DUPLICATE : TAG_ISSUE.TAXONOMY,
		);
