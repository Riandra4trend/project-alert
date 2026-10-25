import { PROFILE_LIMIT } from "@app/schemas";
import { S } from "@mobily/ts-belt";

const AMOUNT_PATTERN = /^\d+(\.\d+)?$/;
const WHOLE_PATTERN = /^\d+$/;

export const parseNumberText = (text: string): number | null => {
	const trimmed = S.trim(text);
	return S.isEmpty(trimmed) ? null : Number(trimmed);
};

export const numberText = (value: number | null): string =>
	value === null ? "" : String(value);

export const isAmountText = (text: string): boolean => {
	const trimmed = S.trim(text);
	return S.isEmpty(trimmed) || AMOUNT_PATTERN.test(trimmed);
};

export const isYearsText = (text: string): boolean => {
	const trimmed = S.trim(text);
	return (
		S.isEmpty(trimmed) ||
		(WHOLE_PATTERN.test(trimmed) && Number(trimmed) <= PROFILE_LIMIT.YEARS_MAX)
	);
};

export const textOrNull = (text: string): string | null => {
	const trimmed = S.trim(text);
	return S.isEmpty(trimmed) ? null : trimmed;
};
