import { A } from "@mobily/ts-belt";
import {
	DELIVERY_STATUS,
	NOTIFICATION_CHANNEL,
	NOTIFICATION_KIND,
	NOTIFICATION_SKIP_REASON,
	type TNotificationSkipReason,
} from "@app/schemas";
import { Effect } from "effect";
import { match } from "ts-pattern";
import { opportunityAvailable } from "#/notification/application/delivery-checks.ts";
import {
	isPaused,
	unsubscribeTokenCreate,
} from "#/notification/application/preference-support.ts";
import {
	NOTIFICATION_POLICY,
	NotificationRepo,
	type TNotificationRepoId,
} from "#/notification/domain/notification.ts";
import {
	NotificationPreferenceRepo,
	type TNotificationPreferenceRepoId,
} from "#/notification/domain/notification-preference.ts";
import {
	type ENotificationSend,
	NotificationSender,
	type TNotificationSenderId,
} from "#/notification/domain/notification-sender.ts";
import type { TAlertView } from "#/notification/domain/notification-view.ts";
import type { TNotificationDigestJob } from "#/platform/queue/job-payloads.ts";
import type { EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

const FIRST_ATTEMPT = 1;

const idsOf = (views: readonly TAlertView[]): readonly string[] =>
	A.map(views, (view): string => view.notificationId);

export const digestDeliver = Effect.fn("notificationDigestDeliver")(function* (
	job: TNotificationDigestJob,
	now: Date,
): Effect.fn.Return<
	number,
	EDatabase | ENotificationSend,
	| TNotificationRepoId
	| TNotificationPreferenceRepoId
	| TNotificationSenderId
	| TEntitlementServiceId
> {
	const repo = yield* NotificationRepo;
	const preferenceRepo = yield* NotificationPreferenceRepo;
	const grant = yield* (yield* EntitlementService).forUser(job.userId);
	const preference = yield* preferenceRepo.ensure(
		job.userId,
		unsubscribeTokenCreate(),
	);
	const claimed = yield* repo.digestClaim(
		job.userId,
		NOTIFICATION_POLICY.DIGEST_LIMIT,
	);
	const blocked = match({
		entitled: grant.entitlements.alerts,
		enabled: preference.emailEnabled,
		paused: isPaused(preference, now),
	})
		.returnType<TNotificationSkipReason | null>()
		.with({ entitled: false }, () => NOTIFICATION_SKIP_REASON.NOT_ENTITLED)
		.with({ enabled: false }, () => NOTIFICATION_SKIP_REASON.CHANNEL_DISABLED)
		.with({ paused: true }, () => NOTIFICATION_SKIP_REASON.PAUSED)
		.otherwise(() => null);

	if (A.isEmpty(claimed)) {
		return 0;
	}

	if (blocked !== null) {
		yield* repo.skip(idsOf(claimed), blocked);
		return 0;
	}

	const [available, unavailable] = A.partition(claimed, (view): boolean =>
		opportunityAvailable(view.opportunity, now),
	);

	if (!A.isEmpty(unavailable)) {
		yield* repo.skip(
			idsOf(unavailable),
			NOTIFICATION_SKIP_REASON.OPPORTUNITY_UNAVAILABLE,
		);
	}

	if (A.isEmpty(available)) {
		return 0;
	}

	const [first] = available;
	const delivery = {
		userId: job.userId,
		channel: NOTIFICATION_CHANNEL.EMAIL,
		kind: NOTIFICATION_KIND.DIGEST,
		attempt: FIRST_ATTEMPT,
		notificationCount: available.length,
	};
	const recipient = {
		email: first.userEmail,
		name: first.userName,
		unsubscribeToken: preference.unsubscribeToken,
	};

	return yield* (yield* NotificationSender).digest(recipient, available).pipe(
		Effect.matchEffect({
			onSuccess: () =>
				Effect.gen(function* () {
					const deliveryId = yield* repo.deliveryRecord({
						...delivery,
						status: DELIVERY_STATUS.SUCCEEDED,
						error: null,
					});
					yield* repo.markSent(idsOf(available), deliveryId, now);
					yield* preferenceRepo.digestMark(job.userId, now);
					return available.length;
				}),
			onFailure: (error) =>
				Effect.gen(function* () {
					yield* repo.deliveryRecord({
						...delivery,
						status: DELIVERY_STATUS.FAILED,
						error: error.message,
					});
					yield* repo.digestRelease(idsOf(available), error.message);
					return yield* error;
				}),
		}),
	);
});
