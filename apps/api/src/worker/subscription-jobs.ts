import { Effect } from "effect";
import { match } from "ts-pattern";
import { runtime } from "#/bootstrap/compose.ts";
import { env } from "#/platform/config/env.ts";
import { logger } from "#/platform/observability/logger.ts";
import { subscriptionModule } from "#/subscription/index.ts";
import { scheduleEvery } from "#/worker/schedule.ts";
import type { TWorkerContext } from "#/worker/worker-context.ts";

const EXPIRY_INTERVAL_MS = 300_000;

const SCHEDULE = {
	SUBSCRIPTION_EXPIRY: "subscription-expiry",
} as const;

export const subscriptionJobsStart = async (
	context: TWorkerContext,
): Promise<void> => {
	const inserted = await runtime.runPromise(
		subscriptionModule.planCatalogEnsure(),
	);
	logger.info({ inserted }, "plan catalog ensured");

	match(env.SCHEDULER_ENABLED)
		.with(true, (): void => {
			scheduleEvery(
				context,
				SCHEDULE.SUBSCRIPTION_EXPIRY,
				EXPIRY_INTERVAL_MS,
				() =>
					subscriptionModule.expire().pipe(
						Effect.tap((expired) =>
							Effect.sync((): void => {
								logger.info({ expired }, "subscription expiry finished");
							}),
						),
					),
			);
		})
		.otherwise((): void => undefined);
};
