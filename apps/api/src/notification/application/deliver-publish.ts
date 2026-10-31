import { Effect } from "effect";
import {
	JobQueueService,
	type TJobQueueServiceId,
} from "#/platform/queue/job-queue.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";

const PUBLISH_DEFERRED = "notification.publish.deferred";

export const deliverPublish = (
	notificationId: string,
	requestedAt: Date,
): Effect.Effect<void, never, TJobQueueServiceId> =>
	JobQueueService.use((queue) =>
		queue.publish(QUEUE_NAME.NOTIFICATION_DELIVER, {
			notificationId,
			requestedAt: requestedAt.toISOString(),
		}),
	).pipe(
		Effect.catch((error) =>
			Effect.logWarning(PUBLISH_DEFERRED, notificationId, error),
		),
	);
