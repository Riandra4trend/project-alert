import { A, D } from "@mobily/ts-belt";
import {
	ALERT_FREQUENCY,
	NOTIFICATION_CHANNEL,
	NOTIFICATION_KIND,
	NOTIFICATION_STATUS,
	type TNotificationKind,
} from "@app/schemas";
import { Effect } from "effect";
import { match } from "ts-pattern";
import {
	isPaused,
	PREFERENCE_FALLBACK,
	type TDeliveryPreference,
} from "#/notification/application/preference-support.ts";
import { deliverPublish } from "#/notification/application/deliver-publish.ts";
import {
	NotificationRepo,
	type TNotificationRepoId,
} from "#/notification/domain/notification.ts";
import { notificationKeyOf } from "#/notification/domain/notification-key.ts";
import {
	NotificationPreferenceRepo,
	type TNotificationPreferenceRepoId,
} from "#/notification/domain/notification-preference.ts";
import type {
	TMatchedAlert,
	TScheduleOutcome,
} from "#/notification/domain/notification-scheduler.ts";
import type { TNotificationDraft } from "#/notification/domain/notification-view.ts";
import type { TJobQueueServiceId } from "#/platform/queue/job-queue.ts";
import type { EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementGrant,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

export const SCHEDULE_SKIP = "skip";

export type TScheduleRoute = typeof SCHEDULE_SKIP | TNotificationKind;

const EMPTY_OUTCOME: TScheduleOutcome = {
	queuedInstant: 0,
	pendingDigest: 0,
	skipped: 0,
	duplicates: 0,
};

export const scheduleRouteOf = (
	grant: TEntitlementGrant | undefined,
	preference: TDeliveryPreference,
	now: Date,
): TScheduleRoute =>
	match({
		deliverable:
			grant?.entitlements.alerts &&
			preference.emailEnabled &&
			!isPaused(preference, now),
		instant:
			grant?.entitlements.instantAlerts === true &&
			preference.frequency === ALERT_FREQUENCY.INSTANT,
	})
		.returnType<TScheduleRoute>()
		.with({ deliverable: false }, () => SCHEDULE_SKIP)
		.with({ instant: true }, () => NOTIFICATION_KIND.INSTANT)
		.otherwise(() => NOTIFICATION_KIND.DIGEST);

const draftOf = (
	alert: TMatchedAlert,
	kind: TNotificationKind,
): TNotificationDraft => ({
	userId: alert.userId,
	opportunityId: alert.opportunityId,
	matchId: alert.matchId,
	channel: NOTIFICATION_CHANNEL.EMAIL,
	kind,
	status:
		kind === NOTIFICATION_KIND.INSTANT
			? NOTIFICATION_STATUS.QUEUED
			: NOTIFICATION_STATUS.PENDING,
	idempotencyKey: notificationKeyOf(
		alert.userId,
		alert.opportunityId,
		NOTIFICATION_CHANNEL.EMAIL,
	),
});

export const notificationSchedule = Effect.fn("notificationSchedule")(
	function* (
		alerts: readonly TMatchedAlert[],
		now: Date,
	): Effect.fn.Return<
		TScheduleOutcome,
		EDatabase,
		| TEntitlementServiceId
		| TNotificationPreferenceRepoId
		| TNotificationRepoId
		| TJobQueueServiceId
	> {
		if (A.isEmpty(alerts)) {
			return EMPTY_OUTCOME;
		}

		const userIds = A.uniq(A.map(alerts, (alert): string => alert.userId));
		const grants = yield* (yield* EntitlementService).forUsers(userIds);
		const preferences = yield* (yield* NotificationPreferenceRepo).findByUsers(
			userIds,
		);

		const routed = A.map(
			alerts,
			(alert): readonly [TMatchedAlert, TScheduleRoute] => [
				alert,
				scheduleRouteOf(
					grants.get(alert.userId),
					preferences.get(alert.userId) ?? PREFERENCE_FALLBACK,
					now,
				),
			],
		);
		const drafts = A.filterMap(routed, ([alert, route]) =>
			route === SCHEDULE_SKIP ? undefined : draftOf(alert, route),
		);

		const inserted = A.isEmpty(drafts)
			? []
			: yield* (yield* NotificationRepo).insertMany(drafts);
		const instant = A.filter(
			inserted,
			(row): boolean => row.kind === NOTIFICATION_KIND.INSTANT,
		);

		yield* Effect.forEach(instant, (row) => deliverPublish(row.id, now), {
			discard: true,
		});

		return D.merge(EMPTY_OUTCOME, {
			queuedInstant: instant.length,
			pendingDigest: inserted.length - instant.length,
			skipped: alerts.length - drafts.length,
			duplicates: drafts.length - inserted.length,
		});
	},
);
