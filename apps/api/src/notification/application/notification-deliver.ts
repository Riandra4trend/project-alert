import { Effect } from "effect";
import { alertCapTake } from "#/notification/application/alert-cap.ts";
import {
	alertAttempt,
	DELIVER_OUTCOME,
	type TDeliverOutcome,
} from "#/notification/application/alert-attempt.ts";
import {
	dailyCapOf,
	digestInstead,
	sendBlockOf,
} from "#/notification/application/delivery-checks.ts";
import { unsubscribeTokenCreate } from "#/notification/application/preference-support.ts";
import {
	NotificationRepo,
	type TNotificationRepoId,
} from "#/notification/domain/notification.ts";
import {
	NotificationPreferenceRepo,
	type TNotificationPreferenceRepoId,
} from "#/notification/domain/notification-preference.ts";
import type {
	ENotificationSend,
	TNotificationSenderId,
} from "#/notification/domain/notification-sender.ts";
import type { TCacheServiceId } from "#/platform/cache/redis.ts";
import type { TNotificationDeliverJob } from "#/platform/queue/job-payloads.ts";
import type { EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

export const notificationDeliver = Effect.fn("notificationDeliver")(function* (
	job: TNotificationDeliverJob,
	now: Date,
): Effect.fn.Return<
	TDeliverOutcome,
	EDatabase | ENotificationSend,
	| TNotificationRepoId
	| TNotificationPreferenceRepoId
	| TNotificationSenderId
	| TEntitlementServiceId
	| TCacheServiceId
> {
	const repo = yield* NotificationRepo;
	const claimed = yield* repo.claim(job.notificationId);

	if (claimed === null) {
		return DELIVER_OUTCOME.IGNORED;
	}

	const view = yield* repo.alertView(claimed.id);

	if (view === null) {
		return DELIVER_OUTCOME.IGNORED;
	}

	const grant = yield* (yield* EntitlementService).forUser(claimed.userId);
	const preference = yield* (yield* NotificationPreferenceRepo).ensure(
		claimed.userId,
		unsubscribeTokenCreate(),
	);
	const blocked = sendBlockOf(grant, preference, view.opportunity, now);

	if (blocked !== null) {
		yield* repo.skip([claimed.id], blocked);
		return DELIVER_OUTCOME.SKIPPED;
	}

	if (digestInstead(grant, preference, claimed.createdAt, now)) {
		yield* repo.toDigest(claimed.id);
		return DELIVER_OUTCOME.DIGEST;
	}

	const withinCap = yield* alertCapTake(
		claimed.userId,
		dailyCapOf(preference.dailyCap, grant),
		now,
	);

	if (!withinCap) {
		yield* repo.toDigest(claimed.id);
		return DELIVER_OUTCOME.DIGEST;
	}

	return yield* alertAttempt(
		claimed,
		{
			email: view.userEmail,
			name: view.userName,
			unsubscribeToken: preference.unsubscribeToken,
		},
		view,
		now,
	);
});
