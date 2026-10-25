import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import type { TBillingProvider } from "@app/schemas";
import { Effect } from "effect";
import {
	SubscriptionRepo,
	type TSubscriptionCause,
	type TSubscriptionEventMetadata,
	type TSubscriptionRepoId,
	type TSubscriptionRow,
} from "#/subscription/domain/subscription.ts";
import type { TSubscriptionTransition } from "#/subscription/domain/subscription-transition.ts";
import { EConflict, type EDatabase } from "#/shared/errors.ts";

export type TTransitionRecordInput = {
	userId: string;
	current: TSubscriptionRow | null;
	transition: TSubscriptionTransition;
	provider: TBillingProvider;
	cause: TSubscriptionCause;
	metadata: TSubscriptionEventMetadata | null;
};

export const subscriptionTransitionRecord = Effect.fn(
	"subscriptionTransitionRecord",
)(function* (
	input: TTransitionRecordInput,
): Effect.fn.Return<
	TSubscriptionRow,
	EDatabase | EConflict,
	TSubscriptionRepoId
> {
	const repo = yield* SubscriptionRepo;

	const row =
		input.current === null
			? yield* repo.insert(input.userId, input.transition.next, input.provider)
			: yield* repo.update(input.current.id, input.transition.next);

	if (row === null) {
		return yield* new EConflict({
			message: SUBSCRIPTION_MESSAGE.ALREADY_SUBSCRIBED,
		});
	}

	yield* repo.eventInsert({
		subscriptionId: row.id,
		userId: input.userId,
		type: input.transition.eventType,
		fromStatus: input.transition.fromStatus,
		toStatus: input.transition.next.status,
		cause: input.cause,
		metadata: input.metadata,
	});

	return row;
});
