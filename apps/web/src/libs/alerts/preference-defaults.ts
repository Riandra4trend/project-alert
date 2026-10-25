import type {
	TEntitlements,
	TNotificationPreference,
	TNotificationPreferenceUpdateInput,
} from "@app/schemas";
import { frequencyFor } from "#/libs/alerts/frequency-options.ts";
import { initialTimezone } from "#/libs/alerts/timezone.ts";

export const preferenceDefaults = (
	stored: TNotificationPreference,
	entitlements: TEntitlements,
	browser: string,
): TNotificationPreferenceUpdateInput => ({
	...stored,
	frequency: frequencyFor(stored.frequency, entitlements),
	timezone: initialTimezone(stored.timezone, browser),
});
