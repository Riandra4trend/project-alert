import "#/bootstrap/polyfill.ts";

import { connectionUrlRedact } from "@app/logger";
import { Effect } from "effect";
import { match } from "ts-pattern";
import { runtime } from "#/bootstrap/compose.ts";
import { CacheService } from "#/platform/cache/redis.ts";
import { env } from "#/platform/config/env.ts";
import { logger } from "#/platform/observability/logger.ts";
import { jobDedupeCreate } from "#/platform/queue/job-dedupe.ts";
import {
	QueueService,
	queueConnectionAwait,
	queueConnectionWatch,
} from "#/platform/queue/rabbitmq.ts";
import {
	SHUTDOWN_SIGNAL,
	SHUTDOWN_STEP,
	shutdownOn,
	shutdownRun,
} from "#/platform/shutdown.ts";
import { maintenanceJobsStart } from "#/worker/maintenance-jobs.ts";
import { matchingJobsStart } from "#/worker/matching-jobs.ts";
import { notificationJobsStart } from "#/worker/notification-jobs.ts";
import { opportunityJobsStart } from "#/worker/opportunity-jobs.ts";
import { sourceJobsStart } from "#/worker/source-jobs.ts";
import { subscriptionJobsStart } from "#/worker/subscription-jobs.ts";
import type { TWorkerContext } from "#/worker/worker-context.ts";

const EXIT_OK = 0;
const EXIT_FAILURE = 1;
const MS_PER_SECOND = 1_000;

const queue = await runtime.runPromise(
	QueueService.use((service) => Effect.succeed(service)),
);

const { client } = await runtime.runPromise(
	CacheService.use((service) => Effect.succeed(service)),
);

logger.info(
	{ broker: connectionUrlRedact(env.RABBITMQ_URL) },
	"worker waiting for the broker",
);

const connection = await runtime
	.runPromise(queueConnectionAwait(queue))
	.catch((cause: unknown): never => {
		logger.error({ err: cause }, "worker gave up waiting for the broker");
		process.exit(EXIT_FAILURE);
	});

const stopping = { started: false };

queueConnectionWatch(connection.model, (reason, cause): void => {
	match(stopping.started)
		.with(true, (): void => undefined)
		.otherwise((): void => {
			logger.error({ err: cause, reason }, "worker.broker.lost");
			process.exit(EXIT_FAILURE);
		});
});

shutdownOn(
	[SHUTDOWN_SIGNAL.TERM, SHUTDOWN_SIGNAL.INT],
	async (signal): Promise<void> => {
		stopping.started = true;
		logger.info({ signal }, "worker stopping");

		const drained = await shutdownRun({
			logger,
			steps: [
				{
					name: SHUTDOWN_STEP.RUNTIME,
					close: (): Promise<void> => runtime.dispose(),
				},
			],
		});

		process.exit(drained ? EXIT_OK : EXIT_FAILURE);
	},
);

const context: TWorkerContext = {
	channel: connection.channel,
	dedupe: jobDedupeCreate(client),
	cache: client,
	tickMs: env.SCHEDULER_TICK_SECONDS * MS_PER_SECOND,
	collectorConcurrency: env.COLLECTOR_CONCURRENCY,
};

await subscriptionJobsStart(context);
await sourceJobsStart(context);
await opportunityJobsStart(context);
await matchingJobsStart(context);
await notificationJobsStart(context);
await maintenanceJobsStart(context);

logger.info(
	{ env: env.NODE_ENV, schedulerEnabled: env.SCHEDULER_ENABLED },
	"worker started",
);
