import { A } from "@mobily/ts-belt";
import { Clock, Effect } from "effect";
import { subscriptionTransitionRecord } from "#/subscription/application/subscription-transition-record.ts";
import { SUBSCRIPTION_GRACE_MS } from "#/subscription/domain/subscription-access.ts";
import {
	SUBSCRIPTION_CAUSE,
	SubscriptionRepo,
	type TSubscriptionRepoId,
	type TSubscriptionRow,
} from "#/subscription/domain/subscription.ts";
import { subscriptionTransition } from "#/subscription/domain/subscription-transition.ts";
import { SUBSCRIPTION_TRIGGER } from "#/subscription/domain/subscription-trigger.ts";
import type { TDbServiceId } from "#/platform/db/db-service.ts";
import { transactional } from "#/platform/db/transaction.ts";
import { ERROR_TAG } from "#/shared/error-tags.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const SUBSCRIPTION_EXPIRE_BATCH = 500;

const expireOne = (
	row: TSubscriptionRow,
	nowMs: number,
): Effect.Effect<boolean, EDatabase, TSubscriptionRepoId> => {
	const transition = subscriptionTransition(row, SUBSCRIPTION_TRIGGER.EXPIRED, {
		nowMs,
		plan: null,
	});

	return transition === null
		? Effect.succeed(false)
		: subscriptionTransitionRecord({
				userId: row.userId,
				current: row,
				transition,
				provider: row.provider,
				cause: SUBSCRIPTION_CAUSE.SCHEDULER,
				metadata: null,
			}).pipe(
				Effect.as(true),
				Effect.catchTag(
					ERROR_TAG.CONFLICT,
					(): Effect.Effect<boolean> => Effect.succeed(false),
				),
			);
};

export const subscriptionExpire = Effect.fn("subscriptionExpire")(
	function* (): Effect.fn.Return<
		number,
		EDatabase,
		TSubscriptionRepoId | TDbServiceId
	> {
		const repo = yield* SubscriptionRepo;
		const nowMs = yield* Clock.currentTimeMillis;

		return yield* transactional(
			Effect.gen(function* () {
				const lapsed = yield* repo.listLapsed(
					new Date(nowMs),
					SUBSCRIPTION_GRACE_MS,
					SUBSCRIPTION_EXPIRE_BATCH,
				);
				const results = yield* Effect.forEach(
					lapsed,
					(row): Effect.Effect<boolean, EDatabase, TSubscriptionRepoId> =>
						expireOne(row, nowMs),
				);
				return A.filter(results, (expired): boolean => expired).length;
			}),
		);
	},
);
