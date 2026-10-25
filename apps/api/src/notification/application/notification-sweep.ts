import { Effect } from "effect";
import { deliverPublish } from "#/notification/application/deliver-publish.ts";
import {
	NOTIFICATION_POLICY,
	NotificationRepo,
	type TNotificationRepoId,
} from "#/notification/domain/notification.ts";
import type { TJobQueueServiceId } from "#/platform/queue/job-queue.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const notificationSweep = Effect.fn("notificationSweep")(function* (
	now: Date,
): Effect.fn.Return<
	number,
	EDatabase,
	TNotificationRepoId | TJobQueueServiceId
> {
	const ids = yield* (yield* NotificationRepo).staleQueued(
		new Date(now.getTime() - NOTIFICATION_POLICY.QUEUED_STALE_MS),
		NOTIFICATION_POLICY.SWEEP_BATCH,
	);

	yield* Effect.forEach(ids, (id) => deliverPublish(id, now), {
		discard: true,
	});

	return ids.length;
});
