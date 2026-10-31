import { match, P } from "ts-pattern";
import { A } from "@mobily/ts-belt";

export const UNCAPPED = Number.POSITIVE_INFINITY;

export const isAtCap = <T>(list: readonly T[], max: number): boolean =>
	A.length(list) >= max;

export const removeItem = <T>(list: readonly T[], item: T): readonly T[] =>
	A.reject(list, (entry) => entry === item);

export const addCapped = <T>(
	list: readonly T[],
	item: T,
	max: number,
): readonly T[] =>
	A.includes(list, item) || isAtCap(list, max) ? list : A.append(list, item);

export const toggleCapped = <T>(
	list: readonly T[],
	item: T,
	max: number,
): readonly T[] =>
	A.includes(list, item) ? removeItem(list, item) : addCapped(list, item, max);

export const toggleKnown = <T extends string>(
	list: readonly T[],
	keys: readonly T[],
	value: string,
): readonly T[] =>
	match(A.find(keys, (candidate) => candidate === value))
		.with(P.nullish, (): readonly T[] => list)
		.otherwise((key): readonly T[] => toggleCapped(list, key, UNCAPPED));
