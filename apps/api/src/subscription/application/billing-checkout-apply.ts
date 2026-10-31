import {
	ACTIVITY_ACTION,
	ACTIVITY_DETAIL,
	ACTIVITY_RESOURCE_TYPE,
	activityDetails,
} from "@app/activity";
import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import {
	BILLING_EVENT_STATUS,
	CHECKOUT_STATUS,
	type TBillingProvider,
} from "@app/schemas";
import { Clock, Effect } from "effect";
import { billingCheckoutSessionFor } from "#/subscription/application/billing-checkout-session-for.ts";
import { matchBackfillRequest } from "#/subscription/application/match-backfill-request.ts";
import { subscriptionTransitionRecord } from "#/subscription/application/subscription-transition-record.ts";
import type {
	TBillingApplyStatus,
	TBillingProviderEvent,
} from "#/subscription/domain/billing-event.ts";
import {
	CheckoutSessionRepo,
	type TCheckoutSessionRepoId,
} from "#/subscription/domain/checkout-session.ts";
import { PlanRepo, type TPlanRepoId } from "#/subscription/domain/plan.ts";
import {
	SUBSCRIPTION_CAUSE,
	SUBSCRIPTION_EVENT_METADATA,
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
	type EBadRequest,
	EConflict,
	type EDatabase,
	ENotFound,
	type EQueue,
} from "#/shared/errors.ts";
import { ROW_LOCK } from "#/shared/row-lock.ts";

export const billingCheckoutCompletedApply = Effect.fn(
	"billingCheckoutCompletedApply",
)(function* (
	provider: TBillingProvider,
	event: TBillingProviderEvent,
	billingEventId: string,
): Effect.fn.Return<
	TBillingApplyStatus,
	EDatabase | EQueue | EConflict | ENotFound | EBadRequest,
	| TCheckoutSessionRepoId
	| TPlanRepoId
	| TSubscriptionRepoId
	| TActivityRecorderId
	| TJobQueueServiceId
> {
	const checkoutRepo = yield* CheckoutSessionRepo;
	const planRepo = yield* PlanRepo;
	const subscriptionRepo = yield* SubscriptionRepo;
	const activity = yield* ActivityRecorder;

	const session = yield* billingCheckoutSessionFor(provider, event);
	if (session.status === CHECKOUT_STATUS.COMPLETED) {
		return BILLING_EVENT_STATUS.IGNORED;
	}
	if (session.status !== CHECKOUT_STATUS.OPEN) {
		return yield* new EConflict({
			message: SUBSCRIPTION_MESSAGE.CHECKOUT_CLOSED,
		});
	}

	const plan = yield* planRepo.findByCode(session.planCode);
	if (plan === null) {
		return yield* new ENotFound({
			message: SUBSCRIPTION_MESSAGE.PLAN_NOT_FOUND,
		});
	}

	const nowMs = yield* Clock.currentTimeMillis;
	const current = yield* subscriptionRepo.findByUserId(
		event.userId,
		ROW_LOCK.UPDATE,
	);
	const transition = subscriptionTransition(
		current,
		SUBSCRIPTION_TRIGGER.CHECKOUT_COMPLETED,
		{ nowMs, plan },
	);
	if (transition === null) {
		return yield* new EConflict({
			message: SUBSCRIPTION_MESSAGE.BILLING_TRANSITION_ILLEGAL,
		});
	}

	const row = yield* subscriptionTransitionRecord({
		userId: event.userId,
		current,
		transition,
		provider,
		cause: SUBSCRIPTION_CAUSE.BILLING,
		metadata: {
			[SUBSCRIPTION_EVENT_METADATA.BILLING_EVENT_ID]: billingEventId,
			[SUBSCRIPTION_EVENT_METADATA.PROVIDER_EVENT_ID]: event.eventId,
			[SUBSCRIPTION_EVENT_METADATA.PROVIDER]: provider,
			[SUBSCRIPTION_EVENT_METADATA.CHECKOUT_SESSION_ID]: session.id,
		},
	});
	yield* checkoutRepo.markStatus(
		session.id,
		CHECKOUT_STATUS.COMPLETED,
		new Date(nowMs),
	);
	yield* activity.insert({
		actorId: event.userId,
		action: ACTIVITY_ACTION.SUBSCRIPTION_ACTIVATE,
		resourceType: ACTIVITY_RESOURCE_TYPE.SUBSCRIPTION,
		resourceId: row.id,
		metadata: activityDetails({
			[ACTIVITY_DETAIL.PLAN]: row.planCode,
			[ACTIVITY_DETAIL.STATUS]: row.status,
			[ACTIVITY_DETAIL.PREVIOUS_STATUS]: transition.fromStatus ?? undefined,
		}),
	});
	yield* matchBackfillRequest(event.userId);

	return BILLING_EVENT_STATUS.PROCESSED;
});

export const billingCheckoutFailedApply = Effect.fn(
	"billingCheckoutFailedApply",
)(function* (
	provider: TBillingProvider,
	event: TBillingProviderEvent,
): Effect.fn.Return<
	TBillingApplyStatus,
	EDatabase | ENotFound | EBadRequest,
	TCheckoutSessionRepoId
> {
	const checkoutRepo = yield* CheckoutSessionRepo;

	const session = yield* billingCheckoutSessionFor(provider, event);
	if (session.status !== CHECKOUT_STATUS.OPEN) {
		return BILLING_EVENT_STATUS.IGNORED;
	}

	yield* checkoutRepo.markStatus(session.id, CHECKOUT_STATUS.FAILED, null);
	return BILLING_EVENT_STATUS.PROCESSED;
});
