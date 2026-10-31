import { Context, type Effect, Schema } from "effect";
import type { TAlertView } from "#/notification/domain/notification-view.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export const NOTIFICATION_ERROR_TAG = {
	SEND: "ENotificationSend",
} as const;

export class ENotificationSend extends Schema.TaggedError<ENotificationSend>()(
	NOTIFICATION_ERROR_TAG.SEND,
	{
		message: Schema.String,
	},
) {}

export type TAlertRecipient = {
	email: string;
	name: string;
	unsubscribeToken: string;
};

export type TNotificationSender = {
	alert: (
		recipient: TAlertRecipient,
		view: TAlertView,
	) => Effect.Effect<void, ENotificationSend>;
	digest: (
		recipient: TAlertRecipient,
		views: readonly TAlertView[],
	) => Effect.Effect<void, ENotificationSend>;
};

export type TNotificationSenderId = TServiceId<
	typeof REPO_TAG.NOTIFICATION_SENDER
>;

export const NotificationSender = Context.Service<
	TNotificationSenderId,
	TNotificationSender
>(REPO_TAG.NOTIFICATION_SENDER);
