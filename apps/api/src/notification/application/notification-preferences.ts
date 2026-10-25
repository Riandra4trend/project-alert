import { NOTIFICATION_MESSAGE } from "@app/messages";
import {
	ALERT_FREQUENCY,
	type TNotificationPreference,
	type TNotificationPreferenceUpdateInput,
} from "@app/schemas";
import { Effect } from "effect";
import {
	timezoneValid,
	toPreferenceDto,
	unsubscribeTokenCreate,
} from "#/notification/application/preference-support.ts";
import {
	NotificationPreferenceRepo,
	type TNotificationPreferenceRepoId,
} from "#/notification/domain/notification-preference.ts";
import { EBadRequest, EForbidden, type EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

export const notificationPreferences = Effect.fn("notificationPreferences")(
	function* (
		userId: string,
	): Effect.fn.Return<
		TNotificationPreference,
		EDatabase,
		TNotificationPreferenceRepoId
	> {
		const repo = yield* NotificationPreferenceRepo;
		const row = yield* repo.ensure(userId, unsubscribeTokenCreate());
		return toPreferenceDto(row);
	},
);

export const notificationPreferencesUpdate = Effect.fn(
	"notificationPreferencesUpdate",
)(function* (
	userId: string,
	input: TNotificationPreferenceUpdateInput,
): Effect.fn.Return<
	TNotificationPreference,
	EBadRequest | EForbidden | EDatabase,
	TNotificationPreferenceRepoId | TEntitlementServiceId
> {
	if (!timezoneValid(input.timezone)) {
		return yield* new EBadRequest({
			message: NOTIFICATION_MESSAGE.TIMEZONE_INVALID,
		});
	}

	if (input.frequency === ALERT_FREQUENCY.INSTANT) {
		const grant = yield* (yield* EntitlementService).forUser(userId);
		if (!grant.entitlements.instantAlerts) {
			return yield* new EForbidden({
				message: NOTIFICATION_MESSAGE.INSTANT_NOT_ALLOWED,
			});
		}
	}

	const repo = yield* NotificationPreferenceRepo;
	const row = yield* repo.upsert(userId, input, unsubscribeTokenCreate());
	return toPreferenceDto(row);
});
