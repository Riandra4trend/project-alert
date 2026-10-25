import { randomBytes } from "node:crypto";
import {
	ALERT_FREQUENCY,
	type TAlertFrequency,
	type TNotificationPreference,
} from "@app/schemas";
import type { TNotificationPreferenceRow } from "#/notification/domain/notification-preference.ts";

const UNSUBSCRIBE_TOKEN_BYTES = 32;
const TOKEN_ENCODING = "base64url";
export const INTL_LOCALE = "en-US";

export type TDeliveryPreference = {
	emailEnabled: boolean;
	frequency: TAlertFrequency;
	pausedUntil: Date | null;
};

export const PREFERENCE_FALLBACK: TDeliveryPreference = {
	emailEnabled: true,
	frequency: ALERT_FREQUENCY.DAILY,
	pausedUntil: null,
};

export const unsubscribeTokenCreate = (): string =>
	randomBytes(UNSUBSCRIBE_TOKEN_BYTES).toString(TOKEN_ENCODING);

export const timezoneValid = (timezone: string): boolean => {
	try {
		new Intl.DateTimeFormat(INTL_LOCALE, { timeZone: timezone });
		return true;
	} catch {
		return false;
	}
};

export const isPaused = (preference: TDeliveryPreference, now: Date): boolean =>
	preference.pausedUntil !== null &&
	preference.pausedUntil.getTime() > now.getTime();

export const toPreferenceDto = (
	row: TNotificationPreferenceRow,
): TNotificationPreference => ({
	emailEnabled: row.emailEnabled,
	frequency: row.frequency,
	digestHour: row.digestHour,
	digestWeekday: row.digestWeekday,
	timezone: row.timezone,
	pausedUntil: row.pausedUntil?.toISOString() ?? null,
	dailyCap: row.dailyCap,
});
