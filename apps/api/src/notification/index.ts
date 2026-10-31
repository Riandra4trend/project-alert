import { Layer } from "effect";
import { digestDeliver } from "#/notification/application/digest-deliver.ts";
import { digestTick } from "#/notification/application/digest-tick.ts";
import { notificationDeliver } from "#/notification/application/notification-deliver.ts";
import { notificationSchedulerLayer } from "#/notification/application/notification-scheduler-layer.ts";
import { notificationSweep } from "#/notification/application/notification-sweep.ts";
import { notificationPreferenceRepoLayer } from "#/notification/infrastructure/notification-preference-repository.ts";
import { notificationRepoLayer } from "#/notification/infrastructure/notification-repository.ts";
import { notificationSenderLayer } from "#/notification/infrastructure/notification-sender.ts";
import { notificationRouterBuild } from "#/notification/presentation/notification-router.ts";
import { unsubscribeMount } from "#/notification/presentation/unsubscribe-mount.ts";

export {
	NotificationScheduler,
	type TMatchedAlert,
	type TNotificationScheduler,
	type TNotificationSchedulerId,
	type TScheduleOutcome,
} from "#/notification/domain/notification-scheduler.ts";
export type { TUnsubscribeMountDeps } from "#/notification/presentation/unsubscribe-mount.ts";

const notificationLayer = notificationSchedulerLayer.pipe(
	Layer.provideMerge(
		Layer.mergeAll(
			notificationRepoLayer,
			notificationPreferenceRepoLayer,
			notificationSenderLayer,
		),
	),
);

export const notificationModule: {
	layer: typeof notificationLayer;
	routerBuild: typeof notificationRouterBuild;
	deliver: typeof notificationDeliver;
	deliverDigest: typeof digestDeliver;
	digestTick: typeof digestTick;
	sweep: typeof notificationSweep;
	unsubscribeMount: typeof unsubscribeMount;
} = {
	layer: notificationLayer,
	routerBuild: notificationRouterBuild,
	deliver: notificationDeliver,
	deliverDigest: digestDeliver,
	digestTick,
	sweep: notificationSweep,
	unsubscribeMount,
};
