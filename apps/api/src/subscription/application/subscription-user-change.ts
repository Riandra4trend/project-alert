import {
	ACTIVITY_DETAIL,
	ACTIVITY_RESOURCE_TYPE,
	activityDetails,
	type TActivityAction,
} from "@app/activity";
import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import type { TSubscriptionSummary } from "@app/schemas";
import { Clock, Effect } from "effect";
import { subscriptionSummaryGet } from "#/subscription/application/subscription-summary.ts";
import { subscriptionTransitionRecord } from "#/subscription/application/subscription-transition-record.ts";
import { PlanRepo, type TPlanRepoId } from "#/subscription/domain/plan.ts";
import {
	SUBSCRIPTION_CAUSE,
	SubscriptionRepo,
	type TSubscriptionRepoId,
} from "#/subscription/domain/subscription.ts";
import { subscriptionTransition } from "#/subscription/domain/subscription-transition.ts";
import type { TSubscriptionTrigger } from "#/subscription/domain/subscription-trigger.ts";
import {
	ActivityRecorder,
	type TActivityRecorderId,
} from "#/shared/activity-recorder.ts";
import { EConflict, type EDatabase, ENotFound } from "#/shared/errors.ts";
import { ROW_LOCK } from "#/shared/row-lock.ts";

export type TSubscriptionUserChange = {
	trigger: TSubscriptionTrigger;
	refusal: string;
	action: TActivityAction;
};

export const subscriptionUserChange = Effect.fn("subscriptionUserChange")(
	function* (
		userId: string,
		change: TSubscriptionUserChange,
	): Effect.fn.Return<
		TSubscriptionSummary,
		EDatabase | ENotFound | EConflict,
		TPlanRepoId | TSubscriptionRepoId | TActivityRecorderId
	> {
		const planRepo = yield* PlanRepo;
		const subscriptionRepo = yield* SubscriptionRepo;
		const activity = yield* ActivityRecorder;

		const current = yield* subscriptionRepo.findByUserId(
			userId,
			ROW_LOCK.UPDATE,
		);
		if (current === null) {
			return yield* new ENotFound({
				message: SUBSCRIPTION_MESSAGE.SUBSCRIPTION_NOT_FOUND,
			});
		}

		const plan = yield* planRepo.findByCode(current.planCode);
		const nowMs = yield* Clock.currentTimeMillis;
		const transition = subscriptionTransition(current, change.trigger, {
			nowMs,
			plan,
		});
		if (transition === null) {
			return yield* new EConflict({ message: change.refusal });
		}

		const row = yield* subscriptionTransitionRecord({
			userId,
			current,
			transition,
			provider: current.provider,
			cause: SUBSCRIPTION_CAUSE.USER,
			metadata: null,
		});

		yield* activity.insert({
			actorId: userId,
			action: change.action,
			resourceType: ACTIVITY_RESOURCE_TYPE.SUBSCRIPTION,
			resourceId: row.id,
			metadata: activityDetails({
				[ACTIVITY_DETAIL.PLAN]: row.planCode,
				[ACTIVITY_DETAIL.STATUS]: row.status,
				[ACTIVITY_DETAIL.PREVIOUS_STATUS]: current.status,
			}),
		});

		return yield* subscriptionSummaryGet(userId);
	},
);
