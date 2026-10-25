import { A } from "@mobily/ts-belt";
import {
	RUN_STATUS,
	SOURCE_HEALTH,
	type TRunStatus,
	type TSourceHealth,
} from "@app/schemas";
import { match } from "ts-pattern";

export const HEALTH_RULE = {
	WINDOW_MS: 604_800_000,
	RECENT_RUNS: 10,
	FAILING_STREAK: 2,
} as const;

export type TSourceHealthSummary = {
	health: TSourceHealth;
	runs7d: number;
	successRate7d: number | null;
};

const COUNTED_STATUSES: readonly TRunStatus[] = [
	RUN_STATUS.SUCCEEDED,
	RUN_STATUS.PARTIAL,
	RUN_STATUS.FAILED,
	RUN_STATUS.BLOCKED,
];

const SUCCESS_STATUSES: readonly TRunStatus[] = [
	RUN_STATUS.SUCCEEDED,
	RUN_STATUS.PARTIAL,
];

const HEALTHY_STATUSES: readonly TRunStatus[] = [RUN_STATUS.SUCCEEDED];

export const healthWindowStart = (now: Date): Date =>
	new Date(now.getTime() - HEALTH_RULE.WINDOW_MS);

export const sourceHealthOf = (
	recentStatuses: readonly TRunStatus[],
	consecutiveFailures: number,
): TSourceHealth => {
	const counted = A.take(
		A.filter(recentStatuses, (status): boolean =>
			A.includes(COUNTED_STATUSES, status),
		),
		HEALTH_RULE.RECENT_RUNS,
	);
	const allHealthy = A.every(counted, (status): boolean =>
		A.includes(HEALTHY_STATUSES, status),
	);

	return match({
		empty: A.isEmpty(counted),
		failing: consecutiveFailures >= HEALTH_RULE.FAILING_STREAK,
		allHealthy,
	})
		.with({ empty: true }, (): TSourceHealth => SOURCE_HEALTH.IDLE)
		.with({ failing: true }, (): TSourceHealth => SOURCE_HEALTH.FAILING)
		.with({ allHealthy: false }, (): TSourceHealth => SOURCE_HEALTH.DEGRADED)
		.otherwise((): TSourceHealth => SOURCE_HEALTH.HEALTHY);
};

export const sourceHealthSummary = (
	windowStatuses: readonly TRunStatus[],
	consecutiveFailures: number,
): TSourceHealthSummary => {
	const counted = A.filter(windowStatuses, (status): boolean =>
		A.includes(COUNTED_STATUSES, status),
	);
	const succeeded = A.filter(counted, (status): boolean =>
		A.includes(SUCCESS_STATUSES, status),
	);
	const runs7d = A.length(counted);

	return {
		health: sourceHealthOf(windowStatuses, consecutiveFailures),
		runs7d,
		successRate7d: runs7d === 0 ? null : A.length(succeeded) / runs7d,
	};
};
