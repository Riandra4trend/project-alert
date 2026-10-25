import { match, P } from "ts-pattern";

export type TDateValue = string | number | null | undefined;

export type TParsedDate = {
	date: Date | null;
	future: boolean;
};

const ISO_DATE =
	/^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)?(Z|[+-]\d{2}:?\d{2})?$/i;
const ISO_DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const RFC_822 =
	/^(?:[a-z]{3},\s*)?\d{1,2}\s+[a-z]{3}\s+\d{2,4}\s+\d{2}:\d{2}(?::\d{2})?\s*(?:[+-]\d{4}|gmt|ut|utc|z|[a-z]{3})?$/i;
const UNIX_SECONDS = /^\d{9,11}$/;
const MS_PER_SECOND = 1000;
const FUTURE_TOLERANCE_MS = 24 * 60 * 60 * MS_PER_SECOND;
const UTC_SUFFIX = "Z";
const SPACE = " ";
const TIME_SEPARATOR = "T";
const MIN_UNIX_SECONDS = 100_000_000;
const MAX_UNIX_SECONDS = 100_000_000_000;

const validDate = (value: Date): Date | null =>
	Number.isNaN(value.getTime()) ? null : value;

const fromUnixSeconds = (seconds: number): Date | null =>
	Number.isFinite(seconds) &&
	seconds >= MIN_UNIX_SECONDS &&
	seconds < MAX_UNIX_SECONDS
		? validDate(new Date(seconds * MS_PER_SECOND))
		: null;

const fromIso = (value: string, offset: string | undefined): Date | null => {
	const normalized = value.replace(SPACE, TIME_SEPARATOR);
	const withZone =
		offset === undefined && !ISO_DATE_ONLY.test(value)
			? normalized + UTC_SUFFIX
			: normalized;
	return validDate(new Date(withZone));
};

const fromString = (raw: string): Date | null => {
	const value = raw.trim();
	const iso = ISO_DATE.exec(value);
	return match(value)
		.when(
			(): boolean => iso !== null,
			(): Date | null => fromIso(value, iso?.[1]),
		)
		.when(
			(text): boolean => RFC_822.test(text),
			(text): Date | null => validDate(new Date(Date.parse(text))),
		)
		.when(
			(text): boolean => UNIX_SECONDS.test(text),
			(text): Date | null => fromUnixSeconds(Number(text)),
		)
		.otherwise((): Date | null => null);
};

export const toDate = (value: TDateValue): Date | null =>
	match(value)
		.with(P.number, fromUnixSeconds)
		.with(P.string, fromString)
		.otherwise((): Date | null => null);

export const parseDate = (value: TDateValue, now: Date): TParsedDate => {
	const date = toDate(value);
	const future =
		date !== null && date.getTime() > now.getTime() + FUTURE_TOLERANCE_MS;
	return future ? { date: null, future: true } : { date, future: false };
};
