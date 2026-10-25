import {
	DATA_QUALITY,
	NOTIFICATION_STATUS,
	OPPORTUNITY_STATUS,
	RUN_STATUS,
	SOURCE_HEALTH,
	SOURCE_STATUS,
	type TDataQuality,
	type TNotificationStatus,
	type TOpportunityStatus,
	type TRunStatus,
	type TSourceHealth,
	type TSourceStatus,
} from "@app/schemas";
import { match } from "ts-pattern";

export const TONE = {
	POSITIVE: "positive",
	WARNING: "warning",
	NEGATIVE: "negative",
	INFO: "info",
	NEUTRAL: "neutral",
} as const;

export type TTone = (typeof TONE)[keyof typeof TONE];

export const sourceHealthTone = (health: TSourceHealth): TTone =>
	match(health)
		.with(SOURCE_HEALTH.HEALTHY, (): TTone => TONE.POSITIVE)
		.with(SOURCE_HEALTH.DEGRADED, (): TTone => TONE.WARNING)
		.with(SOURCE_HEALTH.FAILING, (): TTone => TONE.NEGATIVE)
		.with(SOURCE_HEALTH.IDLE, (): TTone => TONE.NEUTRAL)
		.exhaustive();

export const sourceStatusTone = (status: TSourceStatus): TTone =>
	match(status)
		.with(SOURCE_STATUS.ACTIVE, (): TTone => TONE.POSITIVE)
		.with(SOURCE_STATUS.PAUSED, (): TTone => TONE.WARNING)
		.with(SOURCE_STATUS.DISABLED, (): TTone => TONE.NEUTRAL)
		.with(SOURCE_STATUS.BLOCKED, (): TTone => TONE.NEGATIVE)
		.exhaustive();

export const runStatusTone = (status: TRunStatus): TTone =>
	match(status)
		.with(RUN_STATUS.QUEUED, RUN_STATUS.RUNNING, (): TTone => TONE.INFO)
		.with(RUN_STATUS.SUCCEEDED, (): TTone => TONE.POSITIVE)
		.with(RUN_STATUS.PARTIAL, (): TTone => TONE.WARNING)
		.with(RUN_STATUS.FAILED, RUN_STATUS.BLOCKED, (): TTone => TONE.NEGATIVE)
		.with(RUN_STATUS.SKIPPED, (): TTone => TONE.NEUTRAL)
		.exhaustive();

export const notificationStatusTone = (status: TNotificationStatus): TTone =>
	match(status)
		.with(
			NOTIFICATION_STATUS.PENDING,
			NOTIFICATION_STATUS.QUEUED,
			NOTIFICATION_STATUS.SENDING,
			(): TTone => TONE.INFO,
		)
		.with(NOTIFICATION_STATUS.SENT, (): TTone => TONE.POSITIVE)
		.with(NOTIFICATION_STATUS.FAILED, (): TTone => TONE.NEGATIVE)
		.with(NOTIFICATION_STATUS.SKIPPED, (): TTone => TONE.NEUTRAL)
		.exhaustive();

export const opportunityStatusTone = (status: TOpportunityStatus): TTone =>
	match(status)
		.with(OPPORTUNITY_STATUS.ACTIVE, (): TTone => TONE.POSITIVE)
		.with(OPPORTUNITY_STATUS.EXPIRED, (): TTone => TONE.WARNING)
		.with(OPPORTUNITY_STATUS.CLOSED, (): TTone => TONE.NEUTRAL)
		.with(OPPORTUNITY_STATUS.UNKNOWN, (): TTone => TONE.INFO)
		.exhaustive();

export const qualityTone = (quality: TDataQuality): TTone =>
	match(quality)
		.with(DATA_QUALITY.COMPLETE, (): TTone => TONE.POSITIVE)
		.with(DATA_QUALITY.PARTIAL, (): TTone => TONE.WARNING)
		.with(DATA_QUALITY.SUSPECT, (): TTone => TONE.NEGATIVE)
		.exhaustive();

export const toneDotClass = (tone: TTone): string =>
	match(tone)
		.with(TONE.POSITIVE, () => "bg-emerald-500")
		.with(TONE.WARNING, () => "bg-amber-500")
		.with(TONE.NEGATIVE, () => "bg-destructive")
		.with(TONE.INFO, () => "bg-sky-500")
		.with(TONE.NEUTRAL, () => "bg-muted-foreground")
		.exhaustive();
