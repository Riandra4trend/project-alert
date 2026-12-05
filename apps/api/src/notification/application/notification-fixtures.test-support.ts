import {
	ALERT_FREQUENCY,
	COMPENSATION_PERIOD,
	NOTIFICATION_CHANNEL,
	NOTIFICATION_KIND,
	NOTIFICATION_STATUS,
	OPPORTUNITY_STATUS,
	OPPORTUNITY_TYPE,
	REMOTE_TYPE,
	type TEntitlements,
} from "@app/schemas";
import { D } from "@mobily/ts-belt";
import { Effect } from "effect";
import { type Mock, vi } from "vitest";
import type { TNotificationPreferenceRow } from "#/notification/domain/notification-preference.ts";
import type {
	TAlertView,
	TNotificationRow,
} from "#/notification/domain/notification-view.ts";
import type { TEntitlementGrant } from "#/subscription/index.ts";

export const USER_ID = "user-1";
export const NOTIFICATION_ID = "11111111-1111-4111-8111-111111111111";
export const OPPORTUNITY_ID = "22222222-2222-4222-8222-222222222222";
export const NOW = new Date("2026-10-25T12:00:00Z");

export const succeeding = <A>(value: A): Mock =>
	vi.fn().mockReturnValue(Effect.succeed(value));

const PAID: TEntitlements = {
	alerts: true,
	instantAlerts: true,
	alertFrequencies: [ALERT_FREQUENCY.INSTANT, ALERT_FREQUENCY.DAILY],
	channels: [NOTIFICATION_CHANNEL.EMAIL],
	maxSavedOpportunities: null,
	maxSavedSearches: 10,
	listingDelayHours: 0,
	matchExplanations: true,
	dailyAlertCap: 0,
	discoverySearches: 25,
	discoveryMonitoring: true,
	discoveryResults: 1_000,
};

export const grantOf = (
	overrides: Partial<TEntitlements> = {},
	userId: string = USER_ID,
): TEntitlementGrant => ({
	userId,
	planCode: "pro",
	planName: "Pro",
	status: null,
	entitlements: D.merge(PAID, overrides),
});

export const preferenceOf = (
	overrides: Partial<TNotificationPreferenceRow> = {},
): TNotificationPreferenceRow =>
	D.merge(
		{
			userId: USER_ID,
			emailEnabled: true,
			frequency: ALERT_FREQUENCY.INSTANT,
			digestHour: 8,
			digestWeekday: 1,
			timezone: "UTC",
			pausedUntil: null,
			dailyCap: 20,
			unsubscribeToken: "token-token-token-token",
			lastDigestAt: null,
			createdAt: NOW,
			updatedAt: NOW,
		},
		overrides,
	);

export const notificationRowOf = (
	overrides: Partial<TNotificationRow> = {},
): TNotificationRow =>
	D.merge(
		{
			id: NOTIFICATION_ID,
			userId: USER_ID,
			opportunityId: OPPORTUNITY_ID,
			matchId: null,
			channel: NOTIFICATION_CHANNEL.EMAIL,
			kind: NOTIFICATION_KIND.INSTANT,
			status: NOTIFICATION_STATUS.SENDING,
			skipReason: null,
			idempotencyKey: `${USER_ID}:${OPPORTUNITY_ID}:email`,
			attempts: 0,
			lastError: null,
			deliveryId: null,
			sentAt: null,
			createdAt: new Date(NOW.getTime() - 60_000),
			updatedAt: NOW,
		},
		overrides,
	);

export const alertViewOf = (overrides: Partial<TAlertView> = {}): TAlertView =>
	D.merge(
		{
			notificationId: NOTIFICATION_ID,
			userId: USER_ID,
			userEmail: "member@test.app",
			userName: "Member",
			createdAt: NOW,
			score: 80,
			reasons: [],
			opportunity: {
				id: OPPORTUNITY_ID,
				title: "Engineer",
				type: OPPORTUNITY_TYPE.JOB,
				organizationName: null,
				canonicalUrl: "https://board.test/1",
				locationText: null,
				remoteType: REMOTE_TYPE.UNKNOWN,
				compensationMin: null,
				compensationMax: null,
				compensationCurrency: null,
				compensationPeriod: COMPENSATION_PERIOD.UNKNOWN,
				compensationText: null,
				status: OPPORTUNITY_STATUS.ACTIVE,
				hiddenAt: null,
				duplicateOfId: null,
				applicationDeadline: null,
				sourceName: "Board",
				sourceAttribution: null,
			},
		},
		overrides,
	);
