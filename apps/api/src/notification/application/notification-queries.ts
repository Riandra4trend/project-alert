import { A } from "@mobily/ts-belt";
import type {
	TNotificationAdminList,
	TNotificationAdminListInput,
	TNotificationList,
	TNotificationListInput,
	TNotificationStats,
} from "@app/schemas";
import { Effect } from "effect";
import {
	toNotificationAdminDto,
	toNotificationDto,
} from "#/notification/application/to-notification-dto.ts";
import {
	NotificationRepo,
	type TNotificationRepoId,
} from "#/notification/domain/notification.ts";
import type { EDatabase } from "#/shared/errors.ts";

const STATS_WINDOW_MS = 86_400_000;

export const notificationHistory = Effect.fn("notificationHistory")(function* (
	userId: string,
	input: TNotificationListInput,
): Effect.fn.Return<TNotificationList, EDatabase, TNotificationRepoId> {
	const { items, total } = yield* (yield* NotificationRepo).history(
		userId,
		input,
	);
	return {
		items: A.map(items, toNotificationDto),
		total,
		page: input.page,
		pageSize: input.pageSize,
	};
});

export const notificationAdminList = Effect.fn("notificationAdminList")(
	function* (
		input: TNotificationAdminListInput,
	): Effect.fn.Return<TNotificationAdminList, EDatabase, TNotificationRepoId> {
		const { items, total } = yield* (yield* NotificationRepo).adminList(input);
		return {
			items: A.map(items, toNotificationAdminDto),
			total,
			page: input.page,
			pageSize: input.pageSize,
		};
	},
);

export const notificationAdminStats = Effect.fn("notificationAdminStats")(
	function* (
		now: Date,
	): Effect.fn.Return<TNotificationStats, EDatabase, TNotificationRepoId> {
		const counts = yield* (yield* NotificationRepo).counts(
			new Date(now.getTime() - STATS_WINDOW_MS),
		);
		return {
			byStatus24h: [...counts.byStatus],
			deliveries24h: counts.deliveries,
			failures24h: counts.failures,
			successRate24h:
				counts.deliveries === 0
					? null
					: (counts.deliveries - counts.failures) / counts.deliveries,
			pendingDigest: counts.pendingDigest,
			queued: counts.queued,
			matches24h: counts.matches,
		};
	},
);
