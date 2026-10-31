import { A, D, O } from "@mobily/ts-belt";

export type TEnumOption = {
	value: string;
	label: string;
};

export const enumValueOf = <TValue extends string>(
	values: Readonly<Record<string, TValue>>,
	raw: string | undefined,
): TValue | undefined =>
	O.toUndefined(A.find(D.values(values), (value) => value === raw));

export const enumOptions = <TValue extends string>(
	values: Readonly<Record<string, TValue>>,
	label: (value: TValue) => string,
): readonly TEnumOption[] =>
	A.map(
		D.values(values),
		(value): TEnumOption => ({ value, label: label(value) }),
	);

export const enumValuesOf = <TValue extends string>(
	values: Readonly<Record<string, TValue>>,
	raw: readonly string[],
): TValue[] => [
	...A.filter(D.values(values), (value) => A.includes(raw, value)),
];
