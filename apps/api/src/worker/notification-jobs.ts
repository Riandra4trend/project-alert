import type { TJobRetryPolicy } from "@app/queue";
import { match } from "ts-pattern";
import { notificationModule } from "#/notification/index.ts";
import { env } from "#/platform/config/env.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import { consume } from "#/worker/consume.ts";
import { scheduleEvery } from "#/worker/schedule.ts";
import type { TWorkerContext } from "#/worker/worker-context.ts";

const DELIVER_CONSUMERS = 2;
const DIGEST_CONSUMERS = 1;

const DELIVER_RETRY: TJobRetryPolicy = {
	maxAttempts: 4,
	backoffBaseMs: 30_000,
	backoffFactor: 4,
};

const SCHEDULE = {
	DIGEST: "notification-digest",
	SWEEP: "notification-sweep",
} as const;

export const notificationJobsStart = async (
	context: TWorkerContext,
): Promise<void> => {
	await consume(
		context,
		QUEUE_NAME.NOTIFICATION_DELIVER,
		(payload) => notificationModule.deliver(payload, new Date()),
		{ consumers: DELIVER_CONSUMERS, retry: DELIVER_RETRY },
	);

	await consume(
		context,
		QUEUE_NAME.NOTIFICATION_DIGEST,
		(payload) => notificationModule.deliverDigest(payload, new Date()),
		{ consumers: DIGEST_CONSUMERS },
	);

	match(env.SCHEDULER_ENABLED)
		.with(true, (): void => {
			scheduleEvery(context, SCHEDULE.DIGEST, context.tickMs, () =>
				notificationModule.digestTick(new Date()),
			);
			scheduleEvery(context, SCHEDULE.SWEEP, context.tickMs, () =>
				notificationModule.sweep(new Date()),
			);
		})
		.otherwise((): void => undefined);
};
