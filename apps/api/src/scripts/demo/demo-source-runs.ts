import {
	RUN_ERROR_KIND,
	RUN_STATUS,
	RUN_TRIGGER,
	SOURCE_HEALTH,
	SOURCE_STATUS,
	type TRunStatus,
	type TSourceHealth,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match } from "ts-pattern";
import type { source, sourceRun } from "#/platform/db/tables/source.ts";
import { DEMO_MS } from "#/scripts/demo/demo-constants.ts";
import type { TDemoRandom } from "#/scripts/demo/demo-random.ts";

export type TSourceRunInsert = typeof sourceRun.$inferInsert;

export type TDemoSourceState = Required<
	Pick<
		typeof source.$inferInsert,
		| "status"
		| "consecutiveFailures"
		| "lastRunAt"
		| "lastSuccessAt"
		| "lastError"
	>
>;

export type TDemoRunHistory = {
	runs: readonly TSourceRunInsert[];
	state: TDemoSourceState;
};

type TRunOutcome = Partial<TSourceRunInsert>;

const RUNS = {
	COUNT: 28,
	EVERY_MS: 6 * DEMO_MS.HOUR,
	JITTER_MS: 20 * DEMO_MS.MINUTE,
	START_DELAY_MS: 2_000,
	DURATION_MIN_MS: 1_500,
	DURATION_MAX_MS: 9_000,
	PAGES_MAX: 3,
	SEEN_MIN: 25,
	SEEN_MAX: 60,
	CREATED_MAX: 6,
	UPDATED_MAX: 3,
	INVALID_MAX: 1,
	PARTIAL_INVALID_MIN: 2,
	PARTIAL_INVALID_MAX: 4,
	FAILED_REQUESTS_MAX: 3,
	FAILING_TAIL: 5,
	DEGRADED_FAILURE_AT: 6,
	HEALTHY_PARTIAL_AT: 10,
	TIMEOUT_EVERY: 2,
} as const;

const RUN_ERROR_TEXT = {
	PARTIAL: "Some records could not be parsed and were skipped",
	HTTP: "The listing endpoint answered HTTP 503 Service Unavailable",
	TIMEOUT: "No response within 20 seconds",
} as const;

const statusAt = (health: TSourceHealth, fromEnd: number): TRunStatus =>
	match({ health, fromEnd })
		.with(
			{ health: SOURCE_HEALTH.FAILING },
			(): TRunStatus =>
				fromEnd < RUNS.FAILING_TAIL ? RUN_STATUS.FAILED : RUN_STATUS.SUCCEEDED,
		)
		.with(
			{ health: SOURCE_HEALTH.DEGRADED, fromEnd: 0 },
			(): TRunStatus => RUN_STATUS.PARTIAL,
		)
		.with(
			{ health: SOURCE_HEALTH.DEGRADED, fromEnd: RUNS.DEGRADED_FAILURE_AT },
			(): TRunStatus => RUN_STATUS.FAILED,
		)
		.with(
			{ health: SOURCE_HEALTH.HEALTHY, fromEnd: RUNS.HEALTHY_PARTIAL_AT },
			(): TRunStatus => RUN_STATUS.PARTIAL,
		)
		.otherwise((): TRunStatus => RUN_STATUS.SUCCEEDED);

const collectedOf = (rng: TDemoRandom, invalid: number): TRunOutcome => {
	const pagesFetched = rng.int(1, RUNS.PAGES_MAX);
	const itemsSeen = rng.int(RUNS.SEEN_MIN, RUNS.SEEN_MAX);
	const itemsCreated = rng.int(0, RUNS.CREATED_MAX);
	const itemsUpdated = rng.int(0, RUNS.UPDATED_MAX);
	return {
		pagesFetched,
		requestsMade: pagesFetched + 1,
		itemsSeen,
		itemsCreated,
		itemsUpdated,
		itemsInvalid: invalid,
		itemsUnchanged: itemsSeen - itemsCreated - itemsUpdated - invalid,
	};
};

const failureOf = (rng: TDemoRandom, index: number): TRunOutcome => {
	const timedOut = index % RUNS.TIMEOUT_EVERY === 0;
	return {
		requestsMade: rng.int(1, RUNS.FAILED_REQUESTS_MAX),
		errorKind: timedOut ? RUN_ERROR_KIND.TIMEOUT : RUN_ERROR_KIND.HTTP,
		errorMessage: timedOut ? RUN_ERROR_TEXT.TIMEOUT : RUN_ERROR_TEXT.HTTP,
	};
};

const outcomeOf = (
	rng: TDemoRandom,
	status: TRunStatus,
	index: number,
): TRunOutcome =>
	match(status)
		.with(RUN_STATUS.FAILED, (): TRunOutcome => failureOf(rng, index))
		.with(
			RUN_STATUS.PARTIAL,
			(): TRunOutcome => ({
				...collectedOf(
					rng,
					rng.int(RUNS.PARTIAL_INVALID_MIN, RUNS.PARTIAL_INVALID_MAX),
				),
				errorKind: RUN_ERROR_KIND.PARSE,
				errorMessage: RUN_ERROR_TEXT.PARTIAL,
			}),
		)
		.otherwise(
			(): TRunOutcome => collectedOf(rng, rng.int(0, RUNS.INVALID_MAX)),
		);

const runOf = (
	rng: TDemoRandom,
	sourceId: string,
	health: TSourceHealth,
	index: number,
	now: Date,
): TSourceRunInsert => {
	const status = statusAt(health, RUNS.COUNT - 1 - index);
	const createdAt = new Date(
		now.getTime() -
			(RUNS.COUNT - index) * RUNS.EVERY_MS +
			rng.int(0, RUNS.JITTER_MS),
	);
	const startedAt = new Date(createdAt.getTime() + RUNS.START_DELAY_MS);
	const durationMs = rng.int(RUNS.DURATION_MIN_MS, RUNS.DURATION_MAX_MS);
	return {
		sourceId,
		trigger: RUN_TRIGGER.SCHEDULE,
		status,
		createdAt,
		startedAt,
		finishedAt: new Date(startedAt.getTime() + durationMs),
		durationMs,
		...outcomeOf(rng, status, index),
	};
};

const stateOf = (
	runs: readonly TSourceRunInsert[],
	failureThreshold: number,
): TDemoSourceState => {
	const failures =
		A.getIndexBy(
			A.reverse(runs),
			(run): boolean => run.status !== RUN_STATUS.FAILED,
		) ?? runs.length;
	const last = A.last(runs);
	const lastSuccess = A.last(
		A.filter(runs, (run): boolean => run.status !== RUN_STATUS.FAILED),
	);
	return {
		status:
			failures >= failureThreshold
				? SOURCE_STATUS.PAUSED
				: SOURCE_STATUS.ACTIVE,
		consecutiveFailures: failures,
		lastRunAt: last?.finishedAt ?? null,
		lastSuccessAt: lastSuccess?.finishedAt ?? null,
		lastError: last?.errorMessage ?? null,
	};
};

export const demoRunHistoryOf = (
	rng: TDemoRandom,
	sourceId: string,
	health: TSourceHealth,
	failureThreshold: number,
	now: Date,
): TDemoRunHistory => {
	const runs = A.makeWithIndex(
		RUNS.COUNT,
		(index): TSourceRunInsert => runOf(rng, sourceId, health, index, now),
	);
	return { runs, state: stateOf(runs, failureThreshold) };
};
