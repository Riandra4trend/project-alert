import { A } from "@mobily/ts-belt";

export type TWeighted = {
	weight: number;
};

type TWeightedScan<TItem> = {
	found: TItem | null;
	seen: number;
};

export type TDemoRandom = {
	next: () => number;
	int: (min: number, max: number) => number;
	chance: (probability: number) => boolean;
	pick: <TItem>(items: readonly TItem[]) => TItem;
	weighted: <TItem extends TWeighted>(items: readonly TItem[]) => TItem;
	shuffle: <TItem>(items: readonly TItem[]) => readonly TItem[];
};

const MULBERRY_STEP = 0x6d2b79f5;
const SHIFT_FIRST = 15;
const SHIFT_SECOND = 7;
const SHIFT_THIRD = 14;
const MIX_SECOND = 61;
const UINT32_RANGE = 4_294_967_296;

const mulberry32 = (seed: number): (() => number) => {
	let state = seed >>> 0;
	return (): number => {
		state = (state + MULBERRY_STEP) >>> 0;
		const first = Math.imul(state ^ (state >>> SHIFT_FIRST), state | 1);
		const second =
			first ^
			(first + Math.imul(first ^ (first >>> SHIFT_SECOND), first | MIX_SECOND));
		return ((second ^ (second >>> SHIFT_THIRD)) >>> 0) / UINT32_RANGE;
	};
};

export const demoRandomCreate = (seed: number): TDemoRandom => {
	const next = mulberry32(seed);
	const int = (min: number, max: number): number =>
		min + Math.floor(next() * (max - min + 1));
	const weighted = <TItem extends TWeighted>(
		items: readonly TItem[],
	): TItem => {
		const total = A.reduce(items, 0, (sum, item): number => sum + item.weight);
		const target = next() * total;
		const chosen = A.reduce(
			items,
			{ found: null, seen: 0 } as TWeightedScan<TItem>,
			(state, item): TWeightedScan<TItem> => {
				const seen = state.seen + item.weight;
				return {
					found: state.found ?? (target < seen ? item : null),
					seen,
				};
			},
		);
		return chosen.found ?? A.getUnsafe(items, items.length - 1);
	};
	return {
		next,
		int,
		chance: (probability: number): boolean => next() < probability,
		pick: <TItem>(items: readonly TItem[]): TItem =>
			A.getUnsafe(items, int(0, items.length - 1)),
		weighted,
		shuffle: <TItem>(items: readonly TItem[]): readonly TItem[] =>
			A.map(
				A.sortBy(
					A.map(items, (item): readonly [number, TItem] => [next(), item]),
					([key]): number => key,
				),
				([, item]): TItem => item,
			),
	};
};
