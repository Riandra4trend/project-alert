import { Effect } from "effect";
import { match } from "ts-pattern";
import { runtime } from "#/bootstrap/compose.ts";
import { env } from "#/platform/config/env.ts";
import { logger } from "#/platform/observability/logger.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import { sourceModule, type TSchedulerTickReport } from "#/source/index.ts";
import { consume } from "#/worker/consume.ts";
import { scheduleEvery } from "#/worker/schedule.ts";
import type { TWorkerContext } from "#/worker/worker-context.ts";

const SCHEDULE = {
	SOURCE_SCHEDULER: "source-scheduler",
} as const;

const tickReport = (report: TSchedulerTickReport): void => {
	logger.info(
		{ reaped: report.reaped, scheduled: report.scheduled },
		"source scheduler tick finished",
	);
};

export const sourceJobsStart = async (
	context: TWorkerContext,
): Promise<void> => {
	const inserted = await runtime.runPromise(sourceModule.catalogEnsure());
	logger.info({ inserted }, "source catalog ensured");

	await consume(
		context,
		QUEUE_NAME.SOURCE_COLLECT,
		(payload) => sourceModule.collect(payload),
		{ consumers: context.collectorConcurrency },
	);

	match(env.SCHEDULER_ENABLED)
		.with(true, (): void => {
			scheduleEvery(context, SCHEDULE.SOURCE_SCHEDULER, context.tickMs, () =>
				sourceModule
					.schedulerTick(new Date())
					.pipe(Effect.tap((report) => Effect.sync(() => tickReport(report)))),
			);
		})
		.otherwise((): void => undefined);
};
