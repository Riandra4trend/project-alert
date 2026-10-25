import { CACHE_NAMESPACE, cacheKeyCreate } from "@app/cache";
import { SOURCE_MESSAGE } from "@app/messages";
import { RUN_TRIGGER } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect, Random } from "effect";
import { CacheService, type TCacheServiceId } from "#/platform/cache/redis.ts";
import {
	JobQueueService,
	type TJobQueueServiceId,
} from "#/platform/queue/job-queue.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import {
	SourceRepo,
	type TSourceRepoId,
	type TSourceRow,
} from "#/source/domain/source.ts";
import {
	SourceRunRepo,
	type TSourceRunRepoId,
} from "#/source/domain/source-run.ts";
import {
	nextRunAfterSuccess,
	SCHEDULE_RULE,
	staleRunCutoff,
} from "#/source/domain/source-schedule.ts";
import type { EDatabase, EQueue } from "#/shared/errors.ts";

export type TSchedulerTickReport = {
	reaped: number;
	scheduled: readonly string[];
};

const MS_PER_SECOND = 1_000;
const LOCK_HEADROOM_SECONDS = 60;
const SOURCE_LOCK_SECONDS =
	SCHEDULE_RULE.COLLECT_BUDGET_MS / MS_PER_SECOND + LOCK_HEADROOM_SECONDS;

export const sourceSchedulerTick = Effect.fn("sourceSchedulerTick")(function* (
	now: Date,
): Effect.fn.Return<
	TSchedulerTickReport,
	EDatabase | EQueue,
	TSourceRepoId | TSourceRunRepoId | TCacheServiceId | TJobQueueServiceId
> {
	const sources = yield* SourceRepo;
	const runs = yield* SourceRunRepo;
	const { client } = yield* CacheService;
	const queue = yield* JobQueueService;

	const reaped = yield* runs.reapStale({
		startedBefore: staleRunCutoff(now),
		now,
		message: SOURCE_MESSAGE.RUN_STALE,
	});
	const due = yield* sources.due(now);

	const lockTake = (row: TSourceRow): Effect.Effect<boolean> =>
		Effect.promise(() =>
			client
				.setIfAbsent(
					cacheKeyCreate(CACHE_NAMESPACE.SOURCE_LOCK, row.id),
					SOURCE_LOCK_SECONDS,
					now.toISOString(),
				)
				.catch((): boolean => false),
		);

	const schedule = (
		row: TSourceRow,
	): Effect.Effect<string | null, EDatabase | EQueue> =>
		Effect.gen(function* () {
			const locked = yield* lockTake(row);

			if (!locked) {
				return null;
			}

			const run = yield* runs.create({
				sourceId: row.id,
				trigger: RUN_TRIGGER.SCHEDULE,
				triggeredBy: null,
			});
			const random = yield* Random.next;
			yield* sources.patch(row.id, {
				nextRunAt: nextRunAfterSuccess(now, row.intervalMinutes, random),
			});
			yield* queue.publish(QUEUE_NAME.SOURCE_COLLECT, {
				runId: run.id,
				sourceId: row.id,
			});
			return row.id;
		});

	const results = yield* Effect.forEach(due, schedule);

	return {
		reaped,
		scheduled: A.filterMap(
			results,
			(id): string | undefined => id ?? undefined,
		),
	};
});
