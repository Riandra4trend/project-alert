import { ALERTS_UI_MESSAGE } from "@app/messages";
import {
	ALERT_FREQUENCY,
	NOTIFICATION_LIMIT,
	type TAlertFrequency,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import type { TOption } from "#/libs/opportunity/filter-options.ts";

const HOUR_WIDTH = 2;
const PAD = "0";
const SETTINGS = ALERTS_UI_MESSAGE.SETTINGS;

export const WEEKDAY = {
	SUNDAY: 0,
	MONDAY: 1,
	TUESDAY: 2,
	WEDNESDAY: 3,
	THURSDAY: 4,
	FRIDAY: 5,
	SATURDAY: 6,
} as const;

const WEEKDAY_ORDER: readonly (keyof typeof WEEKDAY)[] = [
	"MONDAY",
	"TUESDAY",
	"WEDNESDAY",
	"THURSDAY",
	"FRIDAY",
	"SATURDAY",
	"SUNDAY",
];

export const hourLabel = (hour: number): string =>
	`${String(hour).padStart(HOUR_WIDTH, PAD)}${SETTINGS.HOUR_SEPARATOR}${SETTINGS.HOUR_MINUTES}`;

export const HOUR_OPTIONS: readonly TOption[] = A.makeWithIndex(
	NOTIFICATION_LIMIT.HOUR_MAX + 1,
	(hour) => ({ value: String(hour), label: hourLabel(hour) }),
);

export const WEEKDAY_OPTIONS: readonly TOption[] = A.map(
	WEEKDAY_ORDER,
	(day) => ({
		value: String(WEEKDAY[day]),
		label: SETTINGS.WEEKDAY_LABEL[day],
	}),
);

export const showsDigestHour = (frequency: TAlertFrequency): boolean =>
	frequency !== ALERT_FREQUENCY.INSTANT;

export const showsWeekday = (frequency: TAlertFrequency): boolean =>
	frequency === ALERT_FREQUENCY.WEEKLY;

export const dailyCapHint = (planCap: number): string =>
	`${SETTINGS.DAILY_CAP_HINT} ${String(planCap)} ${SETTINGS.DAILY_CAP_UNIT}`;
