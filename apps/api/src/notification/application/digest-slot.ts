import { A } from "@mobily/ts-belt";
import { ALERT_FREQUENCY, type TAlertFrequency } from "@app/schemas";
import {
	INTL_LOCALE,
	timezoneValid,
} from "#/notification/application/preference-support.ts";
import { NOTIFICATION_DEFAULT } from "#/platform/db/tables/notification.ts";

export type TDigestSchedule = {
	frequency: TAlertFrequency;
	digestHour: number;
	digestWeekday: number;
	timezone: string;
	lastDigestAt: Date | null;
};

export type TLocalParts = {
	date: string;
	hour: number;
	weekday: number;
	isoWeek: string;
};

export const DIGEST_SCHEDULE_FALLBACK: TDigestSchedule = {
	frequency: ALERT_FREQUENCY.DAILY,
	digestHour: NOTIFICATION_DEFAULT.DIGEST_HOUR,
	digestWeekday: NOTIFICATION_DEFAULT.DIGEST_WEEKDAY,
	timezone: NOTIFICATION_DEFAULT.TIMEZONE,
	lastDigestAt: null,
};

const PART = {
	YEAR: "year",
	MONTH: "month",
	DAY: "day",
	HOUR: "hour",
} as const;

type TPart = (typeof PART)[keyof typeof PART];

const FORMAT_OPTIONS = {
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	hourCycle: "h23",
} as const satisfies Intl.DateTimeFormatOptions;

const MS_PER_DAY = 86_400_000;
const DAYS_PER_WEEK = 7;
const THURSDAY_OFFSET = 3;
const MONDAY_SHIFT = 6;
const PAD_WIDTH = 2;
const PAD_CHAR = "0";
const WEEK_MARK = "W";
const DATE_SEPARATOR = "-";
const SLOT_SEPARATOR = ":";

const pad = (value: number): string =>
	String(value).padStart(PAD_WIDTH, PAD_CHAR);

const isoWeekOf = (year: number, month: number, day: number): string => {
	const date = Date.UTC(year, month - 1, day);
	const mondayIndex =
		(new Date(date).getUTCDay() + MONDAY_SHIFT) % DAYS_PER_WEEK;
	const thursday = new Date(
		date + (THURSDAY_OFFSET - mondayIndex) * MS_PER_DAY,
	);
	const weekYear = thursday.getUTCFullYear();
	const week =
		1 +
		Math.floor(
			(thursday.getTime() - Date.UTC(weekYear, 0, 1)) /
				(MS_PER_DAY * DAYS_PER_WEEK),
		);
	return `${weekYear}${DATE_SEPARATOR}${WEEK_MARK}${pad(week)}`;
};

export const localPartsOf = (at: Date, timezone: string): TLocalParts => {
	const parts = new Intl.DateTimeFormat(INTL_LOCALE, {
		...FORMAT_OPTIONS,
		timeZone: timezone,
	}).formatToParts(at);
	const numberOf = (type: TPart): number =>
		Number(A.find(parts, (part): boolean => part.type === type)?.value);
	const year = numberOf(PART.YEAR);
	const month = numberOf(PART.MONTH);
	const day = numberOf(PART.DAY);

	return {
		date: `${year}${DATE_SEPARATOR}${pad(month)}${DATE_SEPARATOR}${pad(day)}`,
		hour: numberOf(PART.HOUR),
		weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
		isoWeek: isoWeekOf(year, month, day),
	};
};

const slotKeyOf = (local: TLocalParts, weekly: boolean): string =>
	weekly
		? `${ALERT_FREQUENCY.WEEKLY}${SLOT_SEPARATOR}${local.isoWeek}`
		: `${ALERT_FREQUENCY.DAILY}${SLOT_SEPARATOR}${local.date}`;

export const digestSlotOf = (
	schedule: TDigestSchedule,
	now: Date,
): string | null => {
	const zone = timezoneValid(schedule.timezone)
		? schedule.timezone
		: NOTIFICATION_DEFAULT.TIMEZONE;
	const weekly = schedule.frequency === ALERT_FREQUENCY.WEEKLY;
	const local = localPartsOf(now, zone);

	if (local.hour < schedule.digestHour) {
		return null;
	}

	if (weekly && local.weekday !== schedule.digestWeekday) {
		return null;
	}

	const slot = slotKeyOf(local, weekly);
	const previous =
		schedule.lastDigestAt === null
			? null
			: slotKeyOf(localPartsOf(schedule.lastDigestAt, zone), weekly);

	return previous === slot ? null : slot;
};
