import { SCORE_TONE, type TScoreTone } from "#/libs/alerts/match-display.ts";
import {
	STATUS_TONE,
	type TStatusTone,
} from "#/libs/alerts/history-display.ts";

export const LIST_VIEW = {
	PENDING: "pending",
	LOCKED: "locked",
	ERROR: "error",
	READY: "ready",
} as const;

export const SCORE_TONE_CLASS: Readonly<Record<TScoreTone, string>> = {
	[SCORE_TONE.HIGH]: "bg-emerald-500",
	[SCORE_TONE.MEDIUM]: "bg-amber-500",
	[SCORE_TONE.LOW]: "bg-muted-foreground",
};

export const STATUS_TONE_CLASS: Readonly<Record<TStatusTone, string>> = {
	[STATUS_TONE.POSITIVE]:
		"border-emerald-500/40 text-emerald-700 dark:text-emerald-300",
	[STATUS_TONE.NEGATIVE]: "border-destructive/40 text-destructive",
	[STATUS_TONE.PROGRESS]: "border-sky-500/40 text-sky-700 dark:text-sky-300",
	[STATUS_TONE.MUTED]: "text-muted-foreground",
};

export const SETTINGS_FIELD_ID = {
	EMAIL: "alerts-email-enabled",
	FREQUENCY: "alerts-frequency",
	HOUR: "alerts-digest-hour",
	WEEKDAY: "alerts-digest-weekday",
	TIMEZONE: "alerts-timezone",
	DAILY_CAP: "alerts-daily-cap",
	PAUSE: "alerts-pause-until",
	STATUS_FILTER: "alerts-history-status",
} as const;
