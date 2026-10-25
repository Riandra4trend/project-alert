import { match } from "ts-pattern";

export const parseNumberInput = (raw: string): number | null =>
	match(raw.trim())
		.with("", (): null => null)
		.otherwise((text): number => Number(text));

export const rangeHint = (prefix: string, min: number, max: number): string =>
	`${prefix}: ${min} - ${max}`;
