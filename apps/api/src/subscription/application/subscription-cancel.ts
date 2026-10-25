import { ACTIVITY_ACTION } from "@app/activity";
import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import type { TSubscriptionSummary } from "@app/schemas";
import type { Effect } from "effect";
import { subscriptionUserChange } from "#/subscription/application/subscription-user-change.ts";
import type { TPlanRepoId } from "#/subscription/domain/plan.ts";
import type { TSubscriptionRepoId } from "#/subscription/domain/subscription.ts";
import { SUBSCRIPTION_TRIGGER } from "#/subscription/domain/subscription-trigger.ts";
import type { TActivityRecorderId } from "#/shared/activity-recorder.ts";
import type { EConflict, EDatabase, ENotFound } from "#/shared/errors.ts";

export const subscriptionCancel = (
	userId: string,
): Effect.Effect<
	TSubscriptionSummary,
	EDatabase | ENotFound | EConflict,
	TPlanRepoId | TSubscriptionRepoId | TActivityRecorderId
> =>
	subscriptionUserChange(userId, {
		trigger: SUBSCRIPTION_TRIGGER.USER_CANCELED,
		refusal: SUBSCRIPTION_MESSAGE.NOT_CANCELABLE,
		action: ACTIVITY_ACTION.SUBSCRIPTION_CANCEL,
	});
