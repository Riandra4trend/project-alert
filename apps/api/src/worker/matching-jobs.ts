import { Effect } from "effect";
import { match } from "ts-pattern";
import { matchingModule, type TMatchSweepOutcome } from "#/matching/index.ts";
import { env } from "#/platform/config/env.ts";
import { logger } from "#/platform/observability/logger.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import { consume } from "#/worker/consume.ts";
import { scheduleEvery } from "#/worker/schedule.ts";
import type { TWorkerContext } from "#/worker/worker-context.ts";

const SCHEDULE = {
	MATCH_SWEEP: "match-sweep",
} as const;

const SINGLE_CONSUMER = { consumers: 1 } as const;

const sweepReport = (outcome: TMatchSweepOutcome): void => {
	match(outcome.opportunities > 0)
		.with(true, (): void => {
			logger.info(outcome, "match sweep recovered pending opportunities");
		})
		.otherwise((): void => undefined);
};

export const matchingJobsStart = async (
	context: TWorkerContext,
): Promise<void> => {
	await Promise.all([
		consume(
			context,
			QUEUE_NAME.OPPORTUNITY_MATCH,
			(payload) => matchingModule.matchOpportunities(payload),
			SINGLE_CONSUMER,
		),
		consume(
			context,
			QUEUE_NAME.MATCH_BACKFILL,
			(payload) => matchingModule.matchBackfill(payload),
			SINGLE_CONSUMER,
		),
	]);

	match(env.SCHEDULER_ENABLED)
		.with(true, (): void => {
			scheduleEvery(context, SCHEDULE.MATCH_SWEEP, context.tickMs, () =>
				matchingModule
					.matchSweep()
					.pipe(
						Effect.tap((outcome) => Effect.sync(() => sweepReport(outcome))),
					),
			);
		})
		.otherwise((): void => undefined);
};
