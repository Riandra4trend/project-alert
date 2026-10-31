import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import {
	DIGEST_SCHEDULE_FALLBACK,
	digestSlotOf,
} from "#/notification/application/digest-slot.ts";
import {
	NotificationRepo,
	type TNotificationRepoId,
} from "#/notification/domain/notification.ts";
import type { TNotificationDigestJob } from "#/platform/queue/job-payloads.ts";
import {
	JobQueueService,
	type TJobQueueServiceId,
} from "#/platform/queue/job-queue.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import type { EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

const DIGEST_PUBLISH_FAILED = "notification.digest.publish.failed";

export const digestTick = Effect.fn("notificationDigestTick")(function* (
	now: Date,
): Effect.fn.Return<
	number,
	EDatabase,
	TNotificationRepoId | TEntitlementServiceId | TJobQueueServiceId
> {
	const candidates = yield* (yield* NotificationRepo).digestCandidates();

	if (A.isEmpty(candidates)) {
		return 0;
	}

	const grants = yield* (yield* EntitlementService).forUsers(
		A.map(candidates, (candidate): string => candidate.userId),
	);
	const jobs = A.filterMap(
		candidates,
		(candidate): TNotificationDigestJob | undefined => {
			const slot = digestSlotOf(
				candidate.preference ?? DIGEST_SCHEDULE_FALLBACK,
				now,
			);
			const allowed =
				grants.get(candidate.userId)?.entitlements.alerts === true;
			return allowed && slot !== null
				? { userId: candidate.userId, slot }
				: undefined;
		},
	);
	const queue = yield* JobQueueService;

	yield* Effect.forEach(
		jobs,
		(job) =>
			queue
				.publish(QUEUE_NAME.NOTIFICATION_DIGEST, job)
				.pipe(
					Effect.catch((error) =>
						Effect.logWarning(DIGEST_PUBLISH_FAILED, job.userId, error),
					),
				),
		{ discard: true },
	);

	return jobs.length;
});
