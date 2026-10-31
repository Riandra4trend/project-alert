import {
	ACTIVITY_ACTION,
	ACTIVITY_DETAIL,
	ACTIVITY_RESOURCE_TYPE,
	activityDetails,
} from "@app/activity";
import { SOURCE_MESSAGE } from "@app/messages";
import { RUN_TRIGGER, SOURCE_STATUS, type TSourceRun } from "@app/schemas";
import { Effect } from "effect";
import {
	JobQueueService,
	type TJobQueueServiceId,
} from "#/platform/queue/job-queue.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";
import { toSourceRunDto } from "#/source/application/to-source-run-dto.ts";
import { SourceRepo, type TSourceRepoId } from "#/source/domain/source.ts";
import {
	SourceRunRepo,
	type TSourceRunRepoId,
} from "#/source/domain/source-run.ts";
import {
	ActivityRecorder,
	type TActivityRecorderId,
} from "#/shared/activity-recorder.ts";
import {
	EConflict,
	type EDatabase,
	ENotFound,
	type EQueue,
} from "#/shared/errors.ts";

export const sourceRunRequest = Effect.fn("sourceRunRequest")(function* (
	sourceId: string,
	actorId: string,
): Effect.fn.Return<
	TSourceRun,
	ENotFound | EConflict | EDatabase | EQueue,
	TSourceRepoId | TSourceRunRepoId | TActivityRecorderId | TJobQueueServiceId
> {
	const sources = yield* SourceRepo;
	const runs = yield* SourceRunRepo;
	const activity = yield* ActivityRecorder;
	const queue = yield* JobQueueService;
	const found = yield* sources.findById(sourceId);

	if (found === null) {
		return yield* new ENotFound({ message: SOURCE_MESSAGE.NOT_FOUND });
	}

	if (found.status === SOURCE_STATUS.BLOCKED) {
		return yield* new EConflict({ message: SOURCE_MESSAGE.BLOCKED });
	}

	const run = yield* runs.create({
		sourceId,
		trigger: RUN_TRIGGER.MANUAL,
		triggeredBy: actorId,
	});

	yield* activity.insert({
		actorId,
		action: ACTIVITY_ACTION.SOURCE_RUN,
		resourceType: ACTIVITY_RESOURCE_TYPE.SOURCE,
		resourceId: sourceId,
		metadata: activityDetails({ [ACTIVITY_DETAIL.SOURCE_ID]: sourceId }),
	});

	yield* queue.publish(QUEUE_NAME.SOURCE_COLLECT, { runId: run.id, sourceId });

	return toSourceRunDto(run, found.name);
});
