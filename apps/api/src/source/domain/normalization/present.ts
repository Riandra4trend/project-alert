import { A } from "@mobily/ts-belt";

export const presentOnly = <TValue>(
	values: readonly (TValue | null | undefined)[],
): readonly TValue[] =>
	A.filter(
		values,
		(value): value is TValue => value !== null && value !== undefined,
	);
