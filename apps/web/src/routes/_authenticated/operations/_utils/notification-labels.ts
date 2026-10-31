import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import {
	ALERT_FREQUENCY,
	BILLING_INTERVAL,
	NOTIFICATION_CHANNEL,
	NOTIFICATION_KIND,
	NOTIFICATION_SKIP_REASON,
	NOTIFICATION_STATUS,
	SUBSCRIPTION_STATUS,
	type TAlertFrequency,
	type TBillingInterval,
	type TNotificationChannel,
	type TNotificationKind,
	type TNotificationSkipReason,
	type TNotificationStatus,
	type TSubscriptionStatus,
} from "@app/schemas";
import { match } from "ts-pattern";

export const notificationStatusLabel = (status: TNotificationStatus): string =>
	match(status)
		.with(NOTIFICATION_STATUS.PENDING, () => M.NOTIFICATION_STATUS_PENDING)
		.with(NOTIFICATION_STATUS.QUEUED, () => M.NOTIFICATION_STATUS_QUEUED)
		.with(NOTIFICATION_STATUS.SENDING, () => M.NOTIFICATION_STATUS_SENDING)
		.with(NOTIFICATION_STATUS.SENT, () => M.NOTIFICATION_STATUS_SENT)
		.with(NOTIFICATION_STATUS.FAILED, () => M.NOTIFICATION_STATUS_FAILED)
		.with(NOTIFICATION_STATUS.SKIPPED, () => M.NOTIFICATION_STATUS_SKIPPED)
		.exhaustive();

export const skipReasonLabel = (reason: TNotificationSkipReason): string =>
	match(reason)
		.with(NOTIFICATION_SKIP_REASON.NOT_ENTITLED, () => M.SKIP_NOT_ENTITLED)
		.with(
			NOTIFICATION_SKIP_REASON.CHANNEL_DISABLED,
			() => M.SKIP_CHANNEL_DISABLED,
		)
		.with(NOTIFICATION_SKIP_REASON.PAUSED, () => M.SKIP_PAUSED)
		.with(
			NOTIFICATION_SKIP_REASON.OPPORTUNITY_UNAVAILABLE,
			() => M.SKIP_OPPORTUNITY_UNAVAILABLE,
		)
		.with(NOTIFICATION_SKIP_REASON.STALE, () => M.SKIP_STALE)
		.exhaustive();

export const notificationKindLabel = (kind: TNotificationKind): string =>
	match(kind)
		.with(NOTIFICATION_KIND.INSTANT, () => M.NOTIFICATION_KIND_INSTANT)
		.with(NOTIFICATION_KIND.DIGEST, () => M.NOTIFICATION_KIND_DIGEST)
		.exhaustive();

export const subscriptionStatusLabel = (status: TSubscriptionStatus): string =>
	match(status)
		.with(SUBSCRIPTION_STATUS.TRIALING, () => M.SUBSCRIPTION_STATUS_TRIALING)
		.with(SUBSCRIPTION_STATUS.ACTIVE, () => M.SUBSCRIPTION_STATUS_ACTIVE)
		.with(SUBSCRIPTION_STATUS.PAST_DUE, () => M.SUBSCRIPTION_STATUS_PAST_DUE)
		.with(SUBSCRIPTION_STATUS.CANCELED, () => M.SUBSCRIPTION_STATUS_CANCELED)
		.with(SUBSCRIPTION_STATUS.EXPIRED, () => M.SUBSCRIPTION_STATUS_EXPIRED)
		.exhaustive();

export const billingIntervalLabel = (interval: TBillingInterval): string =>
	match(interval)
		.with(BILLING_INTERVAL.NONE, () => M.INTERVAL_NONE)
		.with(BILLING_INTERVAL.MONTH, () => M.INTERVAL_MONTH)
		.with(BILLING_INTERVAL.YEAR, () => M.INTERVAL_YEAR)
		.exhaustive();

export const alertFrequencyLabel = (frequency: TAlertFrequency): string =>
	match(frequency)
		.with(ALERT_FREQUENCY.INSTANT, () => M.FREQUENCY_INSTANT)
		.with(ALERT_FREQUENCY.DAILY, () => M.FREQUENCY_DAILY)
		.with(ALERT_FREQUENCY.WEEKLY, () => M.FREQUENCY_WEEKLY)
		.exhaustive();

export const channelLabel = (channel: TNotificationChannel): string =>
	match(channel)
		.with(NOTIFICATION_CHANNEL.EMAIL, () => M.CHANNEL_EMAIL)
		.exhaustive();
