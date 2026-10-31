import { A, D } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";

export type TConfigEntry = {
	key: string;
	value: string;
};

const displayValue = (value: unknown): string =>
	match(value)
		.with(P.string, (text) => text)
		.otherwise((other) => JSON.stringify(other) ?? String(other));

export const configEntries = (
	config: Readonly<Record<string, unknown>>,
): readonly TConfigEntry[] =>
	A.sort(
		A.map(
			D.toPairs(config),
			([key, value]): TConfigEntry => ({ key, value: displayValue(value) }),
		),
		(left, right) => left.key.localeCompare(right.key),
	);
