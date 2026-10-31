import { z } from "zod";

export const NOTIFICATION_CHANNEL = {
	EMAIL: "email",
} as const;
export type TNotificationChannel =
	(typeof NOTIFICATION_CHANNEL)[keyof typeof NOTIFICATION_CHANNEL];
export const notificationChannelSchema = z.enum(NOTIFICATION_CHANNEL);

export const ALERT_FREQUENCY = {
	INSTANT: "instant",
	DAILY: "daily",
	WEEKLY: "weekly",
} as const;
export type TAlertFrequency =
	(typeof ALERT_FREQUENCY)[keyof typeof ALERT_FREQUENCY];
export const alertFrequencySchema = z.enum(ALERT_FREQUENCY);

export const NOTIFICATION_KIND = {
	INSTANT: "instant",
	DIGEST: "digest",
} as const;
export type TNotificationKind =
	(typeof NOTIFICATION_KIND)[keyof typeof NOTIFICATION_KIND];
export const notificationKindSchema = z.enum(NOTIFICATION_KIND);

export const NOTIFICATION_STATUS = {
	PENDING: "pending",
	QUEUED: "queued",
	SENDING: "sending",
	SENT: "sent",
	FAILED: "failed",
	SKIPPED: "skipped",
} as const;
export type TNotificationStatus =
	(typeof NOTIFICATION_STATUS)[keyof typeof NOTIFICATION_STATUS];
export const notificationStatusSchema = z.enum(NOTIFICATION_STATUS);

export const NOTIFICATION_SKIP_REASON = {
	NOT_ENTITLED: "not_entitled",
	CHANNEL_DISABLED: "channel_disabled",
	PAUSED: "paused",
	OPPORTUNITY_UNAVAILABLE: "opportunity_unavailable",
	STALE: "stale",
} as const;
export type TNotificationSkipReason =
	(typeof NOTIFICATION_SKIP_REASON)[keyof typeof NOTIFICATION_SKIP_REASON];
export const notificationSkipReasonSchema = z.enum(NOTIFICATION_SKIP_REASON);

export const DELIVERY_STATUS = {
	SUCCEEDED: "succeeded",
	FAILED: "failed",
} as const;
export type TDeliveryStatus =
	(typeof DELIVERY_STATUS)[keyof typeof DELIVERY_STATUS];
export const deliveryStatusSchema = z.enum(DELIVERY_STATUS);
