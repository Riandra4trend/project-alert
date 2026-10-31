import type { TNotificationChannel } from "@app/schemas";

const KEY_SEPARATOR = ":";

export const notificationKeyOf = (
	userId: string,
	opportunityId: string,
	channel: TNotificationChannel,
): string =>
	`${userId}${KEY_SEPARATOR}${opportunityId}${KEY_SEPARATOR}${channel}`;
