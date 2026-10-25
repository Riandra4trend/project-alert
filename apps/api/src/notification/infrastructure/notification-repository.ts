import { Effect, Layer } from "effect";
import { NotificationRepo } from "#/notification/domain/notification.ts";
import { notificationListQueries } from "#/notification/infrastructure/notification-list-queries.ts";
import { notificationStateQueries } from "#/notification/infrastructure/notification-state-queries.ts";
import { notificationViewQueries } from "#/notification/infrastructure/notification-view-queries.ts";
import { DbService } from "#/platform/db/db-service.ts";

export const notificationRepoLayer = Layer.effect(
	NotificationRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		return NotificationRepo.of({
			...notificationStateQueries(db),
			...notificationViewQueries(db),
			...notificationListQueries(db),
		});
	}),
);
