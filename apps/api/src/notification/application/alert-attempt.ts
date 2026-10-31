import {
	DELIVERY_STATUS,
	NOTIFICATION_CHANNEL,
	NOTIFICATION_KIND,
} from "@app/schemas";
import { Effect } from "effect";
import {
	NOTIFICATION_POLICY,
	NotificationRepo,
	type TNotificationRepoId,
} from "#/notification/domain/notification.ts";
import {
	type ENotificationSend,
	NotificationSender,
	type TAlertRecipient,
	type TNotificationSenderId,
} from "#/notification/domain/notification-sender.ts";
import type {
	TAlertView,
	TNotificationRow,
} from "#/notification/domain/notification-view.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const DELIVER_OUTCOME = {
	IGNORED: "ignored",
	SKIPPED: "skipped",
	DIGEST: "digest",
	SENT: "sent",
	FAILED: "failed",
} as const;

export type TDeliverOutcome =
	(typeof DELIVER_OUTCOME)[keyof typeof DELIVER_OUTCOME];

const SINGLE = 1;

export const alertAttempt = Effect.fn("alertAttempt")(function* (
	claimed: TNotificationRow,
	recipient: TAlertRecipient,
	view: TAlertView,
	now: Date,
): Effect.fn.Return<
	TDeliverOutcome,
	EDatabase | ENotificationSend,
	TNotificationRepoId | TNotificationSenderId
> {
	const repo = yield* NotificationRepo;
	const sender = yield* NotificationSender;
	const attempt = claimed.attempts + SINGLE;
	const delivery = {
		userId: claimed.userId,
		channel: NOTIFICATION_CHANNEL.EMAIL,
		kind: NOTIFICATION_KIND.INSTANT,
		attempt,
		notificationCount: SINGLE,
	};

	return yield* sender.alert(recipient, view).pipe(
		Effect.matchEffect({
			onSuccess: () =>
				Effect.gen(function* () {
					const deliveryId = yield* repo.deliveryRecord({
						...delivery,
						status: DELIVERY_STATUS.SUCCEEDED,
						error: null,
					});
					yield* repo.markSent([claimed.id], deliveryId, now);
					return DELIVER_OUTCOME.SENT;
				}),
			onFailure: (error) =>
				Effect.gen(function* () {
					yield* repo.deliveryRecord({
						...delivery,
						status: DELIVERY_STATUS.FAILED,
						error: error.message,
					});
					if (attempt >= NOTIFICATION_POLICY.MAX_ATTEMPTS) {
						yield* repo.markFailed(claimed.id, attempt, error.message);
						return DELIVER_OUTCOME.FAILED;
					}
					yield* repo.markRetry(claimed.id, attempt, error.message);
					return yield* error;
				}),
		}),
	);
});
