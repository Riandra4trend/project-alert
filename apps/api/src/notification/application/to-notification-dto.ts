import type { TNotification, TNotificationAdmin } from "@app/schemas";
import type { TNotificationListRow } from "#/notification/domain/notification-view.ts";

export const toNotificationDto = (
	row: TNotificationListRow,
): TNotification => ({
	id: row.id,
	opportunityId: row.opportunityId,
	opportunityTitle: row.opportunityTitle,
	opportunityType: row.opportunityType,
	organizationName: row.organizationName,
	channel: row.channel,
	kind: row.kind,
	status: row.status,
	skipReason: row.skipReason,
	score: row.score,
	attempts: row.attempts,
	createdAt: row.createdAt.toISOString(),
	sentAt: row.sentAt?.toISOString() ?? null,
});

export const toNotificationAdminDto = (
	row: TNotificationListRow,
): TNotificationAdmin => ({
	...toNotificationDto(row),
	userId: row.userId,
	userEmail: row.userEmail,
	lastError: row.lastError,
});
