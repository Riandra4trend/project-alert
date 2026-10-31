import { A } from "@mobily/ts-belt";

export type TPhraseEntry<TKey> = {
	phrase: string;
	key: TKey;
};

type TMatchState<TKey> = {
	rest: string;
	keys: readonly TKey[];
};

type TCompiledPhrase<TKey> = {
	pattern: RegExp;
	key: TKey;
};

const REGEX_SPECIAL = /[.*+?^${}()|[\]\\]/g;
const ESCAPED = "\\$&";
const COMBINING_MARKS = /[\u0300-\u036f]/g;
const DECOMPOSED = "NFD";
const EMPTY = "";
const BLANK = " ";

export const foldText = (value: string): string =>
	value.normalize(DECOMPOSED).replace(COMBINING_MARKS, EMPTY).toLowerCase();

const compile = <TKey>(entry: TPhraseEntry<TKey>): TCompiledPhrase<TKey> => ({
	pattern: new RegExp(
		`(^|[^a-z0-9])(${foldText(entry.phrase).replace(REGEX_SPECIAL, ESCAPED)})(?=[^a-z0-9+#]|$)`,
		"g",
	),
	key: entry.key,
});

export const phraseMatcher = <TKey>(
	entries: readonly TPhraseEntry<TKey>[],
): ((text: string) => readonly TKey[]) => {
	const compiled = A.map(
		A.sortBy(entries, (entry): number => -entry.phrase.length),
		compile,
	);
	return (text: string): readonly TKey[] => {
		const found = A.reduce(
			compiled,
			{ rest: foldText(text), keys: [] } as TMatchState<TKey>,
			(state, entry): TMatchState<TKey> => {
				entry.pattern.lastIndex = 0;
				const hit = entry.pattern.test(state.rest);
				const rest = hit
					? state.rest.replace(
							entry.pattern,
							(_all: string, before: string, phrase: string): string =>
								before + BLANK.repeat(phrase.length),
						)
					: state.rest;
				return {
					rest,
					keys: hit ? A.append(state.keys, entry.key) : state.keys,
				};
			},
		);
		return A.uniq(found.keys);
	};
};

export const phraseEntries = <TKey>(
	key: TKey,
	phrases: readonly string[],
): readonly TPhraseEntry<TKey>[] =>
	A.map(phrases, (phrase): TPhraseEntry<TKey> => ({ phrase, key }));
