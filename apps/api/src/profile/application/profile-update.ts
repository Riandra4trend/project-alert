import {
	ACTIVITY_ACTION,
	ACTIVITY_DETAIL,
	ACTIVITY_RESOURCE_TYPE,
	activityDetailList,
	activityDetails,
} from "@app/activity";
import type { TCareerProfile, TCareerProfileUpdateInput } from "@app/schemas";
import { Clock, Effect } from "effect";
import { toCareerProfileDto } from "#/profile/application/to-career-profile-dto.ts";
import {
	CareerProfileRepo,
	type TCareerProfileRepoId,
} from "#/profile/domain/career-profile.ts";
import { profileChangedFields } from "#/profile/domain/profile-changes.ts";
import { PROFILE_DEFAULTS } from "#/profile/domain/profile-defaults.ts";
import { profileFieldsNormalize } from "#/profile/domain/profile-normalize.ts";
import {
	JobQueueService,
	type TJobQueueServiceId,
} from "#/platform/queue/job-queue.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import {
	ActivityRecorder,
	type TActivityRecorderId,
} from "#/shared/activity-recorder.ts";
import type { EDatabase, EQueue } from "#/shared/errors.ts";

export const profileUpdate = Effect.fn("profileUpdate")(function* (
	input: TCareerProfileUpdateInput,
	userId: string,
): Effect.fn.Return<
	TCareerProfile,
	EDatabase | EQueue,
	TCareerProfileRepoId | TActivityRecorderId | TJobQueueServiceId
> {
	const repo = yield* CareerProfileRepo;
	const activity = yield* ActivityRecorder;
	const jobs = yield* JobQueueService;

	const fields = profileFieldsNormalize(input);
	const previous = yield* repo.findByUserId(userId);
	const record = yield* repo.upsert(fields, userId);

	yield* activity.insert({
		actorId: userId,
		action: ACTIVITY_ACTION.CAREER_PROFILE_UPDATE,
		resourceType: ACTIVITY_RESOURCE_TYPE.CAREER_PROFILE,
		resourceId: userId,
		metadata: activityDetails({
			[ACTIVITY_DETAIL.CHANGED_FIELDS]: activityDetailList(
				profileChangedFields(previous ?? PROFILE_DEFAULTS, fields),
			),
		}),
	});

	const nowMs = yield* Clock.currentTimeMillis;
	yield* jobs.publish(QUEUE_NAME.MATCH_BACKFILL, {
		userId,
		requestedAt: new Date(nowMs).toISOString(),
	});

	return toCareerProfileDto(record);
});
