import { SOURCE_STATUS, type TSourceStatus } from "@app/schemas";

export const SCHEDULE_RULE = {
	JITTER_RATIO: 0.1,
	FAILURE_DELAY_CAP_MS: 21_600_000,
	MS_PER_MINUTE: 60_000,
	STALE_RUN_MS: 900_000,
	COLLECT_BUDGET_MS: 300_000,
	BACKOFF_FACTOR: 2,
} as const;

const jittered = (delayMs: number, random: number): number =>
	Math.round(
		delayMs * (1 - SCHEDULE_RULE.JITTER_RATIO) +
			delayMs * 2 * SCHEDULE_RULE.JITTER_RATIO * random,
	);

export const intervalMsOf = (intervalMinutes: number): number =>
	intervalMinutes * SCHEDULE_RULE.MS_PER_MINUTE;

export const nextRunAfterSuccess = (
	now: Date,
	intervalMinutes: number,
	random: number,
): Date =>
	new Date(now.getTime() + jittered(intervalMsOf(intervalMinutes), random));

export const failureDelayMs = (
	intervalMinutes: number,
	consecutiveFailures: number,
): number => {
	const interval = intervalMsOf(intervalMinutes);
	const grown = Math.min(
		SCHEDULE_RULE.FAILURE_DELAY_CAP_MS,
		interval * SCHEDULE_RULE.BACKOFF_FACTOR ** consecutiveFailures,
	);
	return Math.max(interval, grown);
};

export const nextRunAfterFailure = (
	now: Date,
	intervalMinutes: number,
	consecutiveFailures: number,
	random: number,
): Date =>
	new Date(
		now.getTime() +
			jittered(failureDelayMs(intervalMinutes, consecutiveFailures), random),
	);

export const shouldAutoPause = (
	consecutiveFailures: number,
	failureThreshold: number,
): boolean => consecutiveFailures >= failureThreshold;

export const statusAfterFailure = (
	current: TSourceStatus,
	consecutiveFailures: number,
	failureThreshold: number,
): TSourceStatus =>
	current === SOURCE_STATUS.ACTIVE &&
	shouldAutoPause(consecutiveFailures, failureThreshold)
		? SOURCE_STATUS.PAUSED
		: current;

export const staleRunCutoff = (now: Date): Date =>
	new Date(now.getTime() - SCHEDULE_RULE.STALE_RUN_MS);
