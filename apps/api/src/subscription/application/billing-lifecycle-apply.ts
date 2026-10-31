import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import { BILLING_EVENT_STATUS, type TBillingProvider } from "@app/schemas";
import { Clock, Effect } from "effect";
import { subscriptionTransitionRecord } from "#/subscription/application/subscription-transition-record.ts";
import type {
	TBillingApplyStatus,
	TBillingProviderEvent,
} from "#/subscription/domain/billing-event.ts";
import { PlanRepo, type TPlanRepoId } from "#/subscription/domain/plan.ts";
import {
	SUBSCRIPTION_CAUSE,
	SUBSCRIPTION_EVENT_METADATA,
	SubscriptionRepo,
	type TSubscriptionRepoId,
} from "#/subscription/domain/subscription.ts";
import { subscriptionTransition } from "#/subscription/domain/subscription-transition.ts";
import type { TSubscriptionTrigger } from "#/subscription/domain/subscription-trigger.ts";
import {
	EBadRequest,
	EConflict,
	type EDatabase,
	ENotFound,
} from "#/shared/errors.ts";
import { ROW_LOCK } from "#/shared/row-lock.ts";

export const billingLifecycleApply = Effect.fn("billingLifecycleApply")(
	function* (
		provider: TBillingProvider,
		event: TBillingProviderEvent,
		billingEventId: string,
		trigger: TSubscriptionTrigger,
	): Effect.fn.Return<
		TBillingApplyStatus,
		EDatabase | EConflict | ENotFound | EBadRequest,
		TPlanRepoId | TSubscriptionRepoId
	> {
		const planRepo = yield* PlanRepo;
		const subscriptionRepo = yield* SubscriptionRepo;

		const current = yield* subscriptionRepo.findByUserId(
			event.userId,
			ROW_LOCK.UPDATE,
		);
		if (current === null) {
			return yield* new ENotFound({
				message: SUBSCRIPTION_MESSAGE.SUBSCRIPTION_NOT_FOUND,
			});
		}
		if (current.planCode !== event.planCode || current.provider !== provider) {
			return yield* new EBadRequest({
				message: SUBSCRIPTION_MESSAGE.BILLING_EVENT_MISMATCH,
			});
		}

		const plan = yield* planRepo.findByCode(current.planCode);
		const nowMs = yield* Clock.currentTimeMillis;
		const transition = subscriptionTransition(current, trigger, {
			nowMs,
			plan,
		});
		if (transition === null) {
			return yield* new EConflict({
				message: SUBSCRIPTION_MESSAGE.BILLING_TRANSITION_ILLEGAL,
			});
		}

		yield* subscriptionTransitionRecord({
			userId: event.userId,
			current,
			transition,
			provider,
			cause: SUBSCRIPTION_CAUSE.BILLING,
			metadata: {
				[SUBSCRIPTION_EVENT_METADATA.BILLING_EVENT_ID]: billingEventId,
				[SUBSCRIPTION_EVENT_METADATA.PROVIDER_EVENT_ID]: event.eventId,
				[SUBSCRIPTION_EVENT_METADATA.PROVIDER]: provider,
			},
		});

		return BILLING_EVENT_STATUS.PROCESSED;
	},
);
