import { presentOnly } from "#/source/domain/normalization/present.ts";
import { A, D } from "@mobily/ts-belt";
import {
	isSkillKey,
	SKILL_ALIASES,
	SKILL_LABEL,
	TAG_ONLY_SKILLS,
	type TSkillKey,
} from "@app/schemas";
import {
	foldText,
	phraseEntries,
	phraseMatcher,
	type TPhraseEntry,
} from "#/source/domain/normalization/phrase-match.ts";

const TEXT_EXCLUDED_PHRASES: readonly string[] = ["make"];
const KEY_WORD_SEPARATOR = /_/g;
const SPACE = " ";

const phrasesOf = (key: TSkillKey): readonly string[] =>
	A.uniq(
		A.map([SKILL_LABEL[key], ...(SKILL_ALIASES[key] ?? [])], (phrase): string =>
			foldText(phrase),
		),
	);

const allEntries = A.flat(
	A.map(D.keys(SKILL_LABEL), (key): readonly TPhraseEntry<TSkillKey>[] =>
		phraseEntries(key, phrasesOf(key)),
	),
);

const textEntries = A.filter(
	allEntries,
	(entry): boolean =>
		!A.includes(TAG_ONLY_SKILLS, entry.key) &&
		!A.includes(TEXT_EXCLUDED_PHRASES, entry.phrase),
);

const findInText = phraseMatcher(textEntries);

const tagLookup: ReadonlyMap<string, TSkillKey> = new Map([
	...A.map(allEntries, (entry): readonly [string, TSkillKey] => [
		entry.phrase,
		entry.key,
	]),
	...A.map(D.keys(SKILL_LABEL), (key): readonly [string, TSkillKey] => [
		key.replace(KEY_WORD_SEPARATOR, SPACE),
		key,
	]),
] as [string, TSkillKey][]);

export const skillFromTag = (tag: string): TSkillKey | null => {
	const folded = foldText(tag).trim();
	return tagLookup.get(folded) ?? (isSkillKey(folded) ? folded : null);
};

export const extractSkills = (
	text: string,
	tags: readonly string[],
): readonly TSkillKey[] =>
	A.sort(
		A.uniq([...presentOnly(A.map(tags, skillFromTag)), ...findInText(text)]),
		(left, right): number => left.localeCompare(right),
	);
