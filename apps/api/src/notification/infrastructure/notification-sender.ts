import { A } from "@mobily/ts-belt";
import {
	opportunityAlertMailBuild,
	opportunityDigestMailBuild,
	type TMailMessage,
	type TOpportunityMailFrame,
} from "@app/mail";
import { APP_MESSAGE, NOTIFICATION_MESSAGE } from "@app/messages";
import { Effect, Layer } from "effect";
import { match } from "ts-pattern";
import {
	ENotificationSend,
	NotificationSender,
	type TAlertRecipient,
} from "#/notification/domain/notification-sender.ts";
import {
	alertMailItemOf,
	alertMailLinksOf,
} from "#/notification/infrastructure/alert-mail-item.ts";
import { env } from "#/platform/config/env.ts";
import { MailService } from "#/platform/mail/mailer.ts";

const ERROR_TEXT_MAX = 300;
const URL_PATTERN = /[a-z][a-z0-9+.-]*:\/\/\S+/gi;
const URL_REDACTED = "[url]";

export const sendErrorTextOf = (cause: unknown): string =>
	match(cause)
		.when(
			(found): found is Error => found instanceof Error,
			(found) =>
				`${NOTIFICATION_MESSAGE.SEND_FAILED} ${found.message.replace(URL_PATTERN, URL_REDACTED)}`.slice(
					0,
					ERROR_TEXT_MAX,
				),
		)
		.otherwise(() => NOTIFICATION_MESSAGE.SEND_FAILED);

const frameOf = (recipient: TAlertRecipient): TOpportunityMailFrame => ({
	to: recipient.email,
	name: recipient.name,
	brand: APP_MESSAGE.NAME,
	links: alertMailLinksOf(recipient.unsubscribeToken, env.WEB_ORIGIN),
});

export const notificationSenderLayer = Layer.effect(
	NotificationSender,
	Effect.gen(function* () {
		const { mailer } = yield* MailService;

		const send = (
			message: TMailMessage,
		): Effect.Effect<void, ENotificationSend> =>
			Effect.tryPromise({
				try: () => mailer.send(message),
				catch: (cause) =>
					new ENotificationSend({ message: sendErrorTextOf(cause) }),
			});

		return NotificationSender.of({
			alert: (recipient, view) =>
				send(
					opportunityAlertMailBuild({
						...frameOf(recipient),
						item: alertMailItemOf(view, env.WEB_ORIGIN),
					}),
				),
			digest: (recipient, views) =>
				send(
					opportunityDigestMailBuild({
						...frameOf(recipient),
						items: A.map(views, (view) =>
							alertMailItemOf(view, env.WEB_ORIGIN),
						),
					}),
				),
		});
	}),
);
