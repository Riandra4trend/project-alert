import {
	ACTIVITY_ACTION,
	ACTIVITY_DETAIL,
	ACTIVITY_RESOURCE_TYPE,
	activityDetailList,
	activityDetails,
} from "@app/activity";
import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import { D } from "@mobily/ts-belt";
import { PLAN_CODE, type TPlan, type TPlanUpdateInput } from "@app/schemas";
import { Effect } from "effect";
import { PlanRepo, type TPlanRepoId } from "#/subscription/domain/plan.ts";
import { entitlementsConsistent } from "#/subscription/domain/plan-catalog.ts";
import {
	ActivityRecorder,
	type TActivityRecorderId,
} from "#/shared/activity-recorder.ts";
import { EBadRequest, type EDatabase, ENotFound } from "#/shared/errors.ts";

export const planUpdate = Effect.fn("planUpdate")(function* (
	input: TPlanUpdateInput,
	actorId: string,
): Effect.fn.Return<
	TPlan,
	EDatabase | ENotFound | EBadRequest,
	TPlanRepoId | TActivityRecorderId
> {
	const repo = yield* PlanRepo;
	const activity = yield* ActivityRecorder;

	if (
		input.code === PLAN_CODE.FREE &&
		(input.active === false || (input.priceCents ?? 0) > 0)
	) {
		return yield* new EBadRequest({
			message: SUBSCRIPTION_MESSAGE.PLAN_FREE_LOCKED,
		});
	}
	if (
		input.entitlements !== undefined &&
		!entitlementsConsistent(input.entitlements)
	) {
		return yield* new EBadRequest({
			message: SUBSCRIPTION_MESSAGE.ENTITLEMENTS_INCONSISTENT,
		});
	}

	const updated = yield* repo.update(input);
	if (updated === null) {
		return yield* new ENotFound({
			message: SUBSCRIPTION_MESSAGE.PLAN_NOT_FOUND,
		});
	}

	const { code: _code, ...changes } = input;
	yield* activity.insert({
		actorId,
		action: ACTIVITY_ACTION.PLAN_UPDATE,
		resourceType: ACTIVITY_RESOURCE_TYPE.PLAN,
		resourceId: updated.code,
		metadata: activityDetails({
			[ACTIVITY_DETAIL.PLAN]: updated.code,
			[ACTIVITY_DETAIL.CHANGED_FIELDS]: activityDetailList(
				D.keys(D.filter(changes, (value): boolean => value !== undefined)),
			),
		}),
	});

	return updated;
});
