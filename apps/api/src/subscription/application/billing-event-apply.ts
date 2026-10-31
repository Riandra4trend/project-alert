import { BILLING_EVENT_TYPE, type TBillingProvider } from "@app/schemas";
import type { Effect } from "effect";
import { match } from "ts-pattern";
import {
	billingCheckoutCompletedApply,
	billingCheckoutFailedApply,
} from "#/subscription/application/billing-checkout-apply.ts";
import { billingLifecycleApply } from "#/subscription/application/billing-lifecycle-apply.ts";
import type {
	TBillingApplyStatus,
	TBillingProviderEvent,
} from "#/subscription/domain/billing-event.ts";
import type { TCheckoutSessionRepoId } from "#/subscription/domain/checkout-session.ts";
import type { TPlanRepoId } from "#/subscription/domain/plan.ts";
import type { TSubscriptionRepoId } from "#/subscription/domain/subscription.ts";
import { SUBSCRIPTION_TRIGGER } from "#/subscription/domain/subscription-trigger.ts";
import type { TJobQueueServiceId } from "#/platform/queue/job-queue.ts";
import type { TActivityRecorderId } from "#/shared/activity-recorder.ts";
import type {
	EBadRequest,
	EConflict,
	EDatabase,
	ENotFound,
	EQueue,
} from "#/shared/errors.ts";

export type TBillingApplyServices =
	| TCheckoutSessionRepoId
	| TPlanRepoId
	| TSubscriptionRepoId
	| TActivityRecorderId
	| TJobQueueServiceId;

type TBillingApplyEffect = Effect.Effect<
	TBillingApplyStatus,
	EDatabase | EQueue | EConflict | ENotFound | EBadRequest,
	TBillingApplyServices
>;

export const billingEventApply = (
	provider: TBillingProvider,
	event: TBillingProviderEvent,
	billingEventId: string,
): TBillingApplyEffect =>
	match(event.type)
		.with(
			BILLING_EVENT_TYPE.CHECKOUT_COMPLETED,
			(): TBillingApplyEffect =>
				billingCheckoutCompletedApply(provider, event, billingEventId),
		)
		.with(
			BILLING_EVENT_TYPE.CHECKOUT_FAILED,
			(): TBillingApplyEffect => billingCheckoutFailedApply(provider, event),
		)
		.with(
			BILLING_EVENT_TYPE.SUBSCRIPTION_RENEWED,
			(): TBillingApplyEffect =>
				billingLifecycleApply(
					provider,
					event,
					billingEventId,
					SUBSCRIPTION_TRIGGER.RENEWED,
				),
		)
		.with(
			BILLING_EVENT_TYPE.PAYMENT_FAILED,
			(): TBillingApplyEffect =>
				billingLifecycleApply(
					provider,
					event,
					billingEventId,
					SUBSCRIPTION_TRIGGER.PAYMENT_FAILED,
				),
		)
		.with(
			BILLING_EVENT_TYPE.SUBSCRIPTION_CANCELED,
			(): TBillingApplyEffect =>
				billingLifecycleApply(
					provider,
					event,
					billingEventId,
					SUBSCRIPTION_TRIGGER.PROVIDER_CANCELED,
				),
		)
		.with(
			BILLING_EVENT_TYPE.SUBSCRIPTION_REVOKED,
			(): TBillingApplyEffect =>
				billingLifecycleApply(
					provider,
					event,
					billingEventId,
					SUBSCRIPTION_TRIGGER.REVOKED,
				),
		)
		.exhaustive();
