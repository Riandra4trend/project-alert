import { A } from "@mobily/ts-belt";

export const toggleValue = <TValue extends string>(
	values: readonly TValue[],
	value: TValue,
	on: boolean,
): readonly TValue[] =>
	on
		? A.uniq([...values, value])
		: A.filter(values, (current) => current !== value);
