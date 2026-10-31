import {
	ACTIVITY_ACTION,
	ACTIVITY_DETAIL,
	ACTIVITY_RESOURCE_TYPE,
	activityDetailPrevious,
	activityDetails,
} from "@app/activity";
import { OPPORTUNITY_MESSAGE } from "@app/messages";
import type {
	TOpportunityAdmin,
	TOpportunityModerateInput,
} from "@app/schemas";
import { Effect } from "effect";
import { toOpportunityAdmin } from "#/opportunity/application/to-opportunity-dto.ts";
import {
	OpportunityAdminRepo,
	type TOpportunityAdminRepoId,
} from "#/opportunity/domain/opportunity-admin.ts";
import { moderationPatchOf } from "#/opportunity/domain/opportunity-moderation.ts";
import {
	ActivityRecorder,
	type TActivityRecorderId,
} from "#/shared/activity-recorder.ts";
import { EBadRequest, ENotFound, type EDatabase } from "#/shared/errors.ts";

export const opportunityModerate = Effect.fn("opportunityModerate")(function* (
	input: TOpportunityModerateInput,
	actorId: string,
	now: Date = new Date(),
): Effect.fn.Return<
	TOpportunityAdmin,
	ENotFound | EBadRequest | EDatabase,
	TOpportunityAdminRepoId | TActivityRecorderId
> {
	const adminRepo = yield* OpportunityAdminRepo;
	const activityRecorder = yield* ActivityRecorder;

	const row = yield* adminRepo.findById(input.id, actorId);
	if (row === null) {
		return yield* new ENotFound({ message: OPPORTUNITY_MESSAGE.NOT_FOUND });
	}

	const patch = moderationPatchOf(row, input.action, now);
	if (patch === null) {
		return yield* new EBadRequest({
			message: OPPORTUNITY_MESSAGE.NOT_DUPLICATE,
		});
	}

	yield* adminRepo.update(row.id, patch);
	const nextStatus = patch.status ?? row.status;
	yield* activityRecorder.insert({
		actorId,
		action: ACTIVITY_ACTION.OPPORTUNITY_MODERATE,
		resourceType: ACTIVITY_RESOURCE_TYPE.OPPORTUNITY,
		resourceId: row.id,
		metadata: activityDetails({
			[ACTIVITY_DETAIL.ACTION]: input.action,
			[ACTIVITY_DETAIL.TITLE]: row.title,
			[ACTIVITY_DETAIL.SOURCE_ID]: row.sourceId,
			[ACTIVITY_DETAIL.STATUS]: nextStatus,
			[ACTIVITY_DETAIL.PREVIOUS_STATUS]: activityDetailPrevious(
				row.status,
				nextStatus,
			),
		}),
	});

	const updated = yield* adminRepo.findById(row.id, actorId);
	if (updated === null) {
		return yield* new ENotFound({ message: OPPORTUNITY_MESSAGE.NOT_FOUND });
	}
	return toOpportunityAdmin(updated, now);
});
