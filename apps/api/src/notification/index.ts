import { Layer } from "effect";
import { notificationRouterBuild } from "#/notification/presentation/notification-router.ts";

export {
	NotificationScheduler,
	type TMatchedAlert,
	type TNotificationScheduler,
	type TNotificationSchedulerId,
	type TScheduleOutcome,
} from "#/notification/domain/notification-scheduler.ts";

const notificationLayer = Layer.empty;

export const notificationModule: {
	layer: typeof notificationLayer;
	routerBuild: typeof notificationRouterBuild;
} = {
	layer: notificationLayer,
	routerBuild: notificationRouterBuild,
};
