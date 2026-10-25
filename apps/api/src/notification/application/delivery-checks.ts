import {
	ALERT_FREQUENCY,
	NOTIFICATION_SKIP_REASON,
	OPPORTUNITY_STATUS,
	type TNotificationSkipReason,
} from "@app/schemas";
import { match } from "ts-pattern";
import {
	isPaused,
	type TDeliveryPreference,
} from "#/notification/application/preference-support.ts";
import { NOTIFICATION_POLICY } from "#/notification/domain/notification.ts";
import type { TAlertOpportunity } from "#/notification/domain/notification-view.ts";
import type { TEntitlementGrant } from "#/subscription/index.ts";

const NO_CAP = 0;

export const opportunityAvailable = (
	opportunity: TAlertOpportunity,
	now: Date,
): boolean =>
	opportunity.hiddenAt === null &&
	opportunity.duplicateOfId === null &&
	opportunity.status !== OPPORTUNITY_STATUS.CLOSED &&
	opportunity.status !== OPPORTUNITY_STATUS.EXPIRED &&
	(opportunity.applicationDeadline === null ||
		opportunity.applicationDeadline.getTime() >= now.getTime());

export const sendBlockOf = (
	grant: TEntitlementGrant,
	preference: TDeliveryPreference,
	opportunity: TAlertOpportunity,
	now: Date,
): TNotificationSkipReason | null =>
	match({
		entitled: grant.entitlements.alerts,
		enabled: preference.emailEnabled,
		paused: isPaused(preference, now),
		available: opportunityAvailable(opportunity, now),
	})
		.returnType<TNotificationSkipReason | null>()
		.with({ entitled: false }, () => NOTIFICATION_SKIP_REASON.NOT_ENTITLED)
		.with({ enabled: false }, () => NOTIFICATION_SKIP_REASON.CHANNEL_DISABLED)
		.with({ paused: true }, () => NOTIFICATION_SKIP_REASON.PAUSED)
		.with(
			{ available: false },
			() => NOTIFICATION_SKIP_REASON.OPPORTUNITY_UNAVAILABLE,
		)
		.otherwise(() => null);

export const digestInstead = (
	grant: TEntitlementGrant,
	preference: TDeliveryPreference,
	createdAt: Date,
	now: Date,
): boolean =>
	!grant.entitlements.instantAlerts ||
	preference.frequency !== ALERT_FREQUENCY.INSTANT ||
	now.getTime() - createdAt.getTime() > NOTIFICATION_POLICY.INSTANT_MAX_AGE_MS;

export const dailyCapOf = (
	preferenceCap: number,
	grant: TEntitlementGrant,
): number =>
	grant.entitlements.dailyAlertCap > NO_CAP
		? Math.min(preferenceCap, grant.entitlements.dailyAlertCap)
		: preferenceCap;
