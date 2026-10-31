import type {
	TAlertFrequency,
	TCareerProfileFields,
	TNotificationPreferenceUpdateInput,
	TNotificationSkipReason,
	TOpportunityFilters,
} from "@app/schemas";
import { NOTIFICATION_DEFAULT } from "#/platform/db/tables/notification.ts";
import { DEMO_EMAIL_SUFFIX } from "#/scripts/demo/demo-constants.ts";

export const DEMO_PLAN_STATE = {
	FREE: "free",
	PRO_ACTIVE: "pro_active",
	ANNUAL_ACTIVE: "annual_active",
	TRIALING: "trialing",
	CANCELED: "canceled",
	PAST_DUE: "past_due",
	EXPIRED: "expired",
} as const;

export type TDemoPlanState =
	(typeof DEMO_PLAN_STATE)[keyof typeof DEMO_PLAN_STATE];

export type TDemoAlertSpec = {
	sent: number;
	failed: number;
	pending: number;
	skip: TNotificationSkipReason | null;
};

export type TDemoSavedSearch = {
	name: string;
	filters: TOpportunityFilters;
};

export type TDemoPersona = {
	key: string;
	name: string;
	email: string;
	plan: TDemoPlanState;
	preference: TNotificationPreferenceUpdateInput;
	profile: TCareerProfileFields;
	alerts: TDemoAlertSpec;
	savedCount: number;
	searches: readonly TDemoSavedSearch[];
	feedback: boolean;
};

export const DEMO_NO_ALERTS: TDemoAlertSpec = {
	sent: 0,
	failed: 0,
	pending: 0,
	skip: null,
};

export const demoEmailOf = (local: string): string =>
	`${local}${DEMO_EMAIL_SUFFIX}`;

export const demoPreferenceOf = (
	frequency: TAlertFrequency,
	timezone: string,
): TNotificationPreferenceUpdateInput => ({
	emailEnabled: true,
	frequency,
	digestHour: NOTIFICATION_DEFAULT.DIGEST_HOUR,
	digestWeekday: NOTIFICATION_DEFAULT.DIGEST_WEEKDAY,
	timezone,
	pausedUntil: null,
	dailyCap: NOTIFICATION_DEFAULT.DAILY_CAP,
});
