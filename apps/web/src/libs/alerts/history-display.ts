import { ALERTS_UI_MESSAGE } from "@app/messages";
import {
	NOTIFICATION_STATUS,
	type TNotificationSkipReason,
	type TNotificationStatus,
} from "@app/schemas";
import { match } from "ts-pattern";

export const STATUS_TONE = {
	POSITIVE: "positive",
	NEGATIVE: "negative",
	PROGRESS: "progress",
	MUTED: "muted",
} as const;
export type TStatusTone = (typeof STATUS_TONE)[keyof typeof STATUS_TONE];

export const statusTone = (status: TNotificationStatus): TStatusTone =>
	match(status)
		.with(NOTIFICATION_STATUS.SENT, (): TStatusTone => STATUS_TONE.POSITIVE)
		.with(NOTIFICATION_STATUS.FAILED, (): TStatusTone => STATUS_TONE.NEGATIVE)
		.with(
			NOTIFICATION_STATUS.PENDING,
			NOTIFICATION_STATUS.QUEUED,
			NOTIFICATION_STATUS.SENDING,
			(): TStatusTone => STATUS_TONE.PROGRESS,
		)
		.with(NOTIFICATION_STATUS.SKIPPED, (): TStatusTone => STATUS_TONE.MUTED)
		.exhaustive();

export const statusLabel = (status: TNotificationStatus): string =>
	ALERTS_UI_MESSAGE.HISTORY.STATUS_LABEL[status];

export const skipReasonText = (
	reason: TNotificationSkipReason | null,
): string | null =>
	reason === null
		? null
		: `${ALERTS_UI_MESSAGE.HISTORY.SKIPPED_BECAUSE} ${ALERTS_UI_MESSAGE.HISTORY.SKIP_REASON[reason]}`;
