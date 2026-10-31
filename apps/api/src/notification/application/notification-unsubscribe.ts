import {
	notificationUnsubscribeInputSchema,
	type TNotificationUnsubscribeInput,
	type TNotificationUnsubscribeOutput,
} from "@app/schemas";
import { Effect } from "effect";
import {
	NotificationPreferenceRepo,
	type TNotificationPreferenceRepoId,
} from "#/notification/domain/notification-preference.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const notificationUnsubscribe = Effect.fn("notificationUnsubscribe")(
	function* (
		input: TNotificationUnsubscribeInput,
	): Effect.fn.Return<
		TNotificationUnsubscribeOutput,
		EDatabase,
		TNotificationPreferenceRepoId
	> {
		if (!notificationUnsubscribeInputSchema.safeParse(input).success) {
			return { unsubscribed: false };
		}

		const unsubscribed =
			yield* (yield* NotificationPreferenceRepo).disableByToken(input.token);
		return { unsubscribed };
	},
);
