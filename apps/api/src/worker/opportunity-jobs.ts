import { Effect } from "effect";
import { match } from "ts-pattern";
import { opportunityModule } from "#/opportunity/index.ts";
import { env } from "#/platform/config/env.ts";
import { logger } from "#/platform/observability/logger.ts";
import { scheduleEvery } from "#/worker/schedule.ts";
import type { TWorkerContext } from "#/worker/worker-context.ts";

const EXPIRY_INTERVAL_MS = 3_600_000;

const SCHEDULE = {
	OPPORTUNITY_EXPIRY: "opportunity-expiry",
} as const;

const expiryReport = (expired: number): void => {
	logger.info({ expired }, "opportunity expiry finished");
};

export const opportunityJobsStart = async (
	context: TWorkerContext,
): Promise<void> =>
	match(env.SCHEDULER_ENABLED)
		.with(true, (): void =>
			scheduleEvery(
				context,
				SCHEDULE.OPPORTUNITY_EXPIRY,
				EXPIRY_INTERVAL_MS,
				() =>
					opportunityModule
						.expire()
						.pipe(
							Effect.tap((expired) =>
								Effect.sync((): void => expiryReport(expired)),
							),
						),
			),
		)
		.otherwise((): void => undefined);
