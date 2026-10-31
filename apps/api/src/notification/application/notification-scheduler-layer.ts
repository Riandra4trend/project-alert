import { Effect, Layer } from "effect";
import { notificationSchedule } from "#/notification/application/notification-schedule.ts";
import type { TNotificationRepoId } from "#/notification/domain/notification.ts";
import type { TNotificationPreferenceRepoId } from "#/notification/domain/notification-preference.ts";
import { NotificationScheduler } from "#/notification/domain/notification-scheduler.ts";
import type { TJobQueueServiceId } from "#/platform/queue/job-queue.ts";
import type { TEntitlementServiceId } from "#/subscription/index.ts";

export const notificationSchedulerLayer = Layer.effect(
	NotificationScheduler,
	Effect.gen(function* () {
		const context = yield* Effect.context<
			| TEntitlementServiceId
			| TNotificationPreferenceRepoId
			| TNotificationRepoId
			| TJobQueueServiceId
		>();

		return NotificationScheduler.of({
			scheduleMatches: (alerts) =>
				notificationSchedule(alerts, new Date()).pipe(
					Effect.provideContext(context),
				),
		});
	}),
);
