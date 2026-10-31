import {
	ACTIVITY_ACTION,
	ACTIVITY_DETAIL,
	ACTIVITY_RESOURCE_TYPE,
	activityDetailList,
	activityDetailPrevious,
	activityDetails,
} from "@app/activity";
import { SOURCE_MESSAGE } from "@app/messages";
import {
	SOURCE_CONFIG_FIELD,
	SOURCE_STATUS,
	type TSource,
	type TSourceConfigField,
	type TSourceUpdateInput,
} from "@app/schemas";
import { A, D } from "@mobily/ts-belt";
import { Clock, Effect } from "effect";
import { match } from "ts-pattern";
import { sourceGet } from "#/source/application/source-get.ts";
import {
	SourceRepo,
	type TSourcePatch,
	type TSourceRepoId,
	type TSourceRow,
} from "#/source/domain/source.ts";
import type { TSourceAdapterRegistryId } from "#/source/domain/source-adapter-registry.ts";
import {
	ActivityRecorder,
	type TActivityRecorderId,
} from "#/shared/activity-recorder.ts";
import { type EDatabase, ENotFound } from "#/shared/errors.ts";

const CONFIG_FIELDS: readonly TSourceConfigField[] =
	D.values(SOURCE_CONFIG_FIELD);

const configPatch = (input: TSourceUpdateInput): TSourcePatch =>
	D.filter(
		D.selectKeys(input, CONFIG_FIELDS),
		(value): boolean => value !== undefined,
	) as TSourcePatch;

const enablementPatch = (
	input: TSourceUpdateInput,
	previous: TSourceRow,
	now: Date,
): TSourcePatch =>
	match({
		enabled: input.enabled,
		resumes: !previous.enabled || previous.status !== SOURCE_STATUS.ACTIVE,
	})
		.with(
			{ enabled: true, resumes: true },
			(): TSourcePatch => ({
				status: SOURCE_STATUS.ACTIVE,
				consecutiveFailures: 0,
				nextRunAt: now,
			}),
		)
		.with(
			{ enabled: false },
			(): TSourcePatch => ({
				status: SOURCE_STATUS.DISABLED,
			}),
		)
		.otherwise((): TSourcePatch => ({}));

export const sourceUpdate = Effect.fn("sourceUpdate")(function* (
	input: TSourceUpdateInput,
	actorId: string,
): Effect.fn.Return<
	TSource,
	ENotFound | EDatabase,
	TSourceRepoId | TSourceAdapterRegistryId | TActivityRecorderId
> {
	const sources = yield* SourceRepo;
	const activity = yield* ActivityRecorder;
	const now = new Date(yield* Clock.currentTimeMillis);
	const previous = yield* sources.findById(input.id);

	if (previous === null) {
		return yield* new ENotFound({ message: SOURCE_MESSAGE.NOT_FOUND });
	}

	const updated = yield* sources.patch(input.id, {
		...configPatch(input),
		...enablementPatch(input, previous, now),
	});

	if (updated === null) {
		return yield* new ENotFound({ message: SOURCE_MESSAGE.NOT_FOUND });
	}

	const changed = A.filter(
		CONFIG_FIELDS,
		(field): boolean => previous[field] !== updated[field],
	);

	yield* activity.insert({
		actorId,
		action: ACTIVITY_ACTION.SOURCE_UPDATE,
		resourceType: ACTIVITY_RESOURCE_TYPE.SOURCE,
		resourceId: updated.id,
		metadata: activityDetails({
			[ACTIVITY_DETAIL.SOURCE_ID]: updated.id,
			[ACTIVITY_DETAIL.CHANGED_FIELDS]: activityDetailList(changed),
			[ACTIVITY_DETAIL.STATUS]: updated.status,
			[ACTIVITY_DETAIL.PREVIOUS_STATUS]: activityDetailPrevious(
				previous.status,
				updated.status,
			),
		}),
	});

	return yield* sourceGet({ id: updated.id });
});
