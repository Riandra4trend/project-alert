import { A, S } from "@mobily/ts-belt";
import { match } from "ts-pattern";

const DATE_SEPARATOR = "-";
const PART_WIDTH = 2;
const YEAR_WIDTH = 4;
const PAD = "0";
const END_OF_DAY = { HOUR: 23, MINUTE: 59, SECOND: 59, MS: 999 } as const;

const pad = (value: number, width: number): string =>
	String(value).padStart(width, PAD);

const isValidDate = (date: Date): boolean => !Number.isNaN(date.getTime());

export const localDateOf = (date: Date): string =>
	A.join(
		[
			pad(date.getFullYear(), YEAR_WIDTH),
			pad(date.getMonth() + 1, PART_WIDTH),
			pad(date.getDate(), PART_WIDTH),
		],
		DATE_SEPARATOR,
	);

export const pauseDateOf = (iso: string | null): string =>
	match(iso === null ? null : new Date(iso))
		.when(
			(date): date is Date => date !== null && isValidDate(date),
			(date): string => localDateOf(date),
		)
		.otherwise((): string => "");

const endOfDay = (date: string): Date => {
	const [year, month, day] = A.map(S.split(date, DATE_SEPARATOR), Number);
	return new Date(
		year ?? Number.NaN,
		(month ?? Number.NaN) - 1,
		day ?? Number.NaN,
		END_OF_DAY.HOUR,
		END_OF_DAY.MINUTE,
		END_OF_DAY.SECOND,
		END_OF_DAY.MS,
	);
};

export const pauseIsoOf = (date: string): string | null =>
	match(endOfDay(date.trim()))
		.when(isValidDate, (end): string => end.toISOString())
		.otherwise((): null => null);

export const isPaused = (iso: string | null, now: Date): boolean =>
	iso !== null && new Date(iso).getTime() > now.getTime();
