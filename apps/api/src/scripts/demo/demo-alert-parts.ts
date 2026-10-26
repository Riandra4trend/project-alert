import {
	DELIVERY_STATUS,
	NOTIFICATION_CHANNEL,
	NOTIFICATION_KIND,
	NOTIFICATION_STATUS,
	type TAlertFrequency,
	type TNotificationKind,
	type TNotificationSkipReason,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { NOTIFICATION_POLICY } from "#/notification/domain/notification.ts";
import { notificationKeyOf } from "#/notification/domain/notification-key.ts";
import type {
	notification,
	notificationDelivery,
} from "#/platform/db/tables/notification.ts";
import {
	DEMO_MESSAGE_ID_HOST,
	DEMO_MS,
} from "#/scripts/demo/demo-constants.ts";
import type { TDemoAlertSpec } from "#/scripts/demo/demo-persona-kit.ts";

export type TDemoMatchRef = {
	matchId: string;
	opportunityId: string;
	firstSeenAt: Date;
};

export type TNotificationInsert = typeof notification.$inferInsert;
export type TDeliveryInsert = typeof notificationDelivery.$inferInsert;

export type TDemoAlertPlan = {
	deliveries: readonly TDeliveryInsert[];
	notifications: readonly TNotificationInsert[];
	lastDigestAt: Date | null;
};

export type TDemoAlertSubject = {
	userId: string;
	frequency: TAlertFrequency;
	spec: TDemoAlertSpec;
};

export const DEMO_ALERT_TIMING = {
	CREATED_AFTER_MS: 5 * DEMO_MS.MINUTE,
	SENT_AFTER_MS: DEMO_MS.MINUTE,
	RETRY_GAP_MS: 2 * DEMO_MS.MINUTE,
	FRESH_MS: 20 * DEMO_MS.HOUR,
	DAILY_MS: DEMO_MS.DAY,
	WEEKLY_MS: 6 * DEMO_MS.DAY,
} as const;

export const DEMO_DELIVERY_ERROR = "Connection to the mail server timed out";

const MESSAGE_ID = { OPEN: "<", AT: "@", CLOSE: ">" } as const;
export const DEMO_FIRST_ATTEMPT = 1;

const messageIdOf = (id: string): string =>
	`${MESSAGE_ID.OPEN}${id}${MESSAGE_ID.AT}${DEMO_MESSAGE_ID_HOST}${MESSAGE_ID.CLOSE}`;

export const later = (moment: Date, ms: number): Date =>
	new Date(moment.getTime() + ms);

export const createdAtOf = (ref: TDemoMatchRef): Date =>
	later(ref.firstSeenAt, DEMO_ALERT_TIMING.CREATED_AFTER_MS);

export const baseOf = (
	userId: string,
	ref: TDemoMatchRef,
	kind: TNotificationKind,
): TNotificationInsert => ({
	userId,
	opportunityId: ref.opportunityId,
	matchId: ref.matchId,
	channel: NOTIFICATION_CHANNEL.EMAIL,
	kind,
	status: NOTIFICATION_STATUS.PENDING,
	idempotencyKey: notificationKeyOf(
		userId,
		ref.opportunityId,
		NOTIFICATION_CHANNEL.EMAIL,
	),
	createdAt: createdAtOf(ref),
	updatedAt: createdAtOf(ref),
});

export const deliveryOf = (
	userId: string,
	id: string,
	kind: TNotificationKind,
	count: number,
	at: Date,
): TDeliveryInsert => ({
	id,
	userId,
	channel: NOTIFICATION_CHANNEL.EMAIL,
	kind,
	status: DELIVERY_STATUS.SUCCEEDED,
	attempt: DEMO_FIRST_ATTEMPT,
	notificationCount: count,
	providerMessageId: messageIdOf(id),
	createdAt: at,
});

export const plansMerged = (
	plans: readonly TDemoAlertPlan[],
): TDemoAlertPlan => ({
	deliveries: A.flat(A.map(plans, (plan) => plan.deliveries)),
	notifications: A.flat(A.map(plans, (plan) => plan.notifications)),
	lastDigestAt: null,
});

export const sentOf = (
	userId: string,
	ref: TDemoMatchRef,
	idCreate: () => string,
): TDemoAlertPlan => {
	const id = idCreate();
	const sentAt = later(createdAtOf(ref), DEMO_ALERT_TIMING.SENT_AFTER_MS);
	return {
		deliveries: [deliveryOf(userId, id, NOTIFICATION_KIND.INSTANT, 1, sentAt)],
		notifications: [
			{
				...baseOf(userId, ref, NOTIFICATION_KIND.INSTANT),
				status: NOTIFICATION_STATUS.SENT,
				attempts: DEMO_FIRST_ATTEMPT,
				deliveryId: id,
				sentAt,
				updatedAt: sentAt,
			},
		],
		lastDigestAt: null,
	};
};

export const failedOf = (
	userId: string,
	ref: TDemoMatchRef,
	idCreate: () => string,
): TDemoAlertPlan => {
	const attempts = A.makeWithIndex(
		NOTIFICATION_POLICY.MAX_ATTEMPTS,
		(index): TDeliveryInsert => ({
			...deliveryOf(
				userId,
				idCreate(),
				NOTIFICATION_KIND.INSTANT,
				1,
				later(createdAtOf(ref), (index + 1) * DEMO_ALERT_TIMING.RETRY_GAP_MS),
			),
			status: DELIVERY_STATUS.FAILED,
			attempt: index + 1,
			providerMessageId: null,
			error: DEMO_DELIVERY_ERROR,
		}),
	);
	return {
		deliveries: attempts,
		notifications: [
			{
				...baseOf(userId, ref, NOTIFICATION_KIND.INSTANT),
				status: NOTIFICATION_STATUS.FAILED,
				attempts: NOTIFICATION_POLICY.MAX_ATTEMPTS,
				lastError: DEMO_DELIVERY_ERROR,
			},
		],
		lastDigestAt: null,
	};
};

export const skippedOf = (
	userId: string,
	ref: TDemoMatchRef,
	reason: TNotificationSkipReason,
): TDemoAlertPlan => ({
	deliveries: [],
	notifications: [
		{
			...baseOf(userId, ref, NOTIFICATION_KIND.INSTANT),
			status: NOTIFICATION_STATUS.SKIPPED,
			skipReason: reason,
		},
	],
	lastDigestAt: null,
});
