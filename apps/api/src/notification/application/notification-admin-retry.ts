import {
	ACTIVITY_ACTION,
	ACTIVITY_DETAIL,
	ACTIVITY_RESOURCE_TYPE,
	activityDetails,
} from "@app/activity";
import { NOTIFICATION_MESSAGE } from "@app/messages";
import {
	NOTIFICATION_STATUS,
	type TNotificationAdmin,
	type TNotificationIdInput,
} from "@app/schemas";
import { Effect } from "effect";
import { deliverPublish } from "#/notification/application/deliver-publish.ts";
import { toNotificationAdminDto } from "#/notification/application/to-notification-dto.ts";
import {
	NotificationRepo,
	type TNotificationRepoId,
} from "#/notification/domain/notification.ts";
import type { TJobQueueServiceId } from "#/platform/queue/job-queue.ts";
import {
	ActivityRecorder,
	type TActivityRecorderId,
} from "#/shared/activity-recorder.ts";
import { EConflict, type EDatabase, ENotFound } from "#/shared/errors.ts";

export const notificationAdminRetry = Effect.fn("notificationAdminRetry")(
	function* (
		input: TNotificationIdInput,
		actorId: string,
		now: Date,
	): Effect.fn.Return<
		TNotificationAdmin,
		ENotFound | EConflict | EDatabase,
		TNotificationRepoId | TActivityRecorderId | TJobQueueServiceId
	> {
		const repo = yield* NotificationRepo;
		const retried = yield* repo.retry(input.id);

		if (!retried) {
			const found = yield* repo.exists(input.id);
			if (!found) {
				return yield* new ENotFound({
					message: NOTIFICATION_MESSAGE.NOT_FOUND,
				});
			}
			return yield* new EConflict({
				message: NOTIFICATION_MESSAGE.RETRY_CONFLICT,
			});
		}

		const row = yield* repo.adminFind(input.id);

		if (row === null) {
			return yield* new ENotFound({ message: NOTIFICATION_MESSAGE.NOT_FOUND });
		}

		yield* (yield* ActivityRecorder).insert({
			actorId,
			action: ACTIVITY_ACTION.NOTIFICATION_RETRY,
			resourceType: ACTIVITY_RESOURCE_TYPE.NOTIFICATION,
			resourceId: row.id,
			metadata: activityDetails({
				[ACTIVITY_DETAIL.STATUS]: NOTIFICATION_STATUS.QUEUED,
				[ACTIVITY_DETAIL.PREVIOUS_STATUS]: NOTIFICATION_STATUS.FAILED,
				[ACTIVITY_DETAIL.TITLE]: row.opportunityTitle,
			}),
		});
		yield* deliverPublish(row.id, now);

		return toNotificationAdminDto(row);
	},
);
