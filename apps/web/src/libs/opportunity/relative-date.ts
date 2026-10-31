import { match } from "ts-pattern";

const LOCALE = "en-US";
const NUMERIC_AUTO = "auto";

const MS = {
	MINUTE: 60_000,
	HOUR: 3_600_000,
	DAY: 86_400_000,
	WEEK: 604_800_000,
	MONTH: 2_592_000_000,
	YEAR: 31_536_000_000,
} as const;

const UNIT = {
	MINUTE: "minute",
	HOUR: "hour",
	DAY: "day",
	WEEK: "week",
	MONTH: "month",
	YEAR: "year",
} as const;

type TRelativeStep = {
	unit: Intl.RelativeTimeFormatUnit;
	size: number;
};

const stepFor = (elapsed: number): TRelativeStep =>
	match(Math.abs(elapsed))
		.when(
			(span) => span < MS.HOUR,
			() => ({ unit: UNIT.MINUTE, size: MS.MINUTE }),
		)
		.when(
			(span) => span < MS.DAY,
			() => ({ unit: UNIT.HOUR, size: MS.HOUR }),
		)
		.when(
			(span) => span < MS.WEEK,
			() => ({ unit: UNIT.DAY, size: MS.DAY }),
		)
		.when(
			(span) => span < MS.MONTH,
			() => ({ unit: UNIT.WEEK, size: MS.WEEK }),
		)
		.when(
			(span) => span < MS.YEAR,
			() => ({ unit: UNIT.MONTH, size: MS.MONTH }),
		)
		.otherwise(() => ({ unit: UNIT.YEAR, size: MS.YEAR }));

export const formatRelative = (value: string, now: Date): string => {
	const elapsed = new Date(value).getTime() - now.getTime();
	const step = stepFor(elapsed);
	return new Intl.RelativeTimeFormat(LOCALE, { numeric: NUMERIC_AUTO }).format(
		Math.round(elapsed / step.size),
		step.unit,
	);
};

export const daysUntil = (value: string, now: Date): number =>
	Math.max(0, Math.ceil((new Date(value).getTime() - now.getTime()) / MS.DAY));
