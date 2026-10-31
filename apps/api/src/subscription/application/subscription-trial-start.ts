import {
	ACTIVITY_ACTION,
	ACTIVITY_DETAIL,
	ACTIVITY_RESOURCE_TYPE,
	activityDetails,
} from "@app/activity";
import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import type {
	TSubscriptionSummary,
	TSubscriptionTrialInput,
} from "@app/schemas";
import { Clock, Effect } from "effect";
import { matchBackfillRequest } from "#/subscription/application/match-backfill-request.ts";
import { subscriptionSummaryGet } from "#/subscription/application/subscription-summary.ts";
import { subscriptionTransitionRecord } from "#/subscription/application/subscription-transition-record.ts";
import {
	BillingProviders,
	type TBillingProvidersId,
} from "#/subscription/domain/billing-provider.ts";
import { PlanRepo, type TPlanRepoId } from "#/subscription/domain/plan.ts";
import { planIsPaid } from "#/subscription/domain/plan-catalog.ts";
import { subscriptionHasAccess } from "#/subscription/domain/subscription-access.ts";
import {
	SUBSCRIPTION_CAUSE,
	SubscriptionRepo,
	type TSubscriptionRepoId,
} from "#/subscription/domain/subscription.ts";
import { subscriptionTransition } from "#/subscription/domain/subscription-transition.ts";
import { SUBSCRIPTION_TRIGGER } from "#/subscription/domain/subscription-trigger.ts";
import type { TJobQueueServiceId } from "#/platform/queue/job-queue.ts";
import {
	ActivityRecorder,
	type TActivityRecorderId,
} from "#/shared/activity-recorder.ts";
import {
	EBadRequest,
	EConflict,
	type EDatabase,
	ENotFound,
	type EQueue,
} from "#/shared/errors.ts";
import { ROW_LOCK } from "#/shared/row-lock.ts";

export const subscriptionTrialStart = Effect.fn("subscriptionTrialStart")(
	function* (
		input: TSubscriptionTrialInput,
		userId: string,
	): Effect.fn.Return<
		TSubscriptionSummary,
		EDatabase | EQueue | ENotFound | EBadRequest | EConflict,
		| TPlanRepoId
		| TSubscriptionRepoId
		| TBillingProvidersId
		| TActivityRecorderId
		| TJobQueueServiceId
	> {
		const planRepo = yield* PlanRepo;
		const subscriptionRepo = yield* SubscriptionRepo;
		const providers = yield* BillingProviders;
		const activity = yield* ActivityRecorder;

		const plan = yield* planRepo.findByCode(input.planCode);
		if (plan === null) {
			return yield* new ENotFound({
				message: SUBSCRIPTION_MESSAGE.PLAN_NOT_FOUND,
			});
		}
		if (!plan.active || !planIsPaid(plan)) {
			return yield* new EBadRequest({
				message: SUBSCRIPTION_MESSAGE.PLAN_NOT_PURCHASABLE,
			});
		}
		if (plan.trialDays <= 0) {
			return yield* new EBadRequest({
				message: SUBSCRIPTION_MESSAGE.TRIAL_NOT_OFFERED,
			});
		}

		const nowMs = yield* Clock.currentTimeMillis;
		const current = yield* subscriptionRepo.findByUserId(
			userId,
			ROW_LOCK.UPDATE,
		);
		if (current !== null && current.trialUsedAt !== null) {
			return yield* new EConflict({
				message: SUBSCRIPTION_MESSAGE.TRIAL_ALREADY_USED,
			});
		}
		if (current !== null && subscriptionHasAccess(current, nowMs)) {
			return yield* new EConflict({
				message: SUBSCRIPTION_MESSAGE.ALREADY_SUBSCRIBED,
			});
		}

		const transition = subscriptionTransition(
			current,
			SUBSCRIPTION_TRIGGER.TRIAL_START,
			{ nowMs, plan },
		);
		if (transition === null) {
			return yield* new EConflict({
				message: SUBSCRIPTION_MESSAGE.ALREADY_SUBSCRIBED,
			});
		}

		const row = yield* subscriptionTransitionRecord({
			userId,
			current,
			transition,
			provider: current?.provider ?? providers.defaultCode,
			cause: SUBSCRIPTION_CAUSE.USER,
			metadata: null,
		});

		yield* activity.insert({
			actorId: userId,
			action: ACTIVITY_ACTION.SUBSCRIPTION_TRIAL_START,
			resourceType: ACTIVITY_RESOURCE_TYPE.SUBSCRIPTION,
			resourceId: row.id,
			metadata: activityDetails({ [ACTIVITY_DETAIL.PLAN]: plan.code }),
		});
		yield* matchBackfillRequest(userId);

		return yield* subscriptionSummaryGet(userId);
	},
);
