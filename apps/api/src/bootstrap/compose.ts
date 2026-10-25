import { Layer, ManagedRuntime } from "effect";
import { activityModule } from "#/activity/index.ts";
import { authModule } from "#/auth/index.ts";
import { healthModule } from "#/health/index.ts";
import { matchingModule } from "#/matching/index.ts";
import { newsletterModule } from "#/newsletter/index.ts";
import { noteModule } from "#/note/index.ts";
import { notificationModule } from "#/notification/index.ts";
import { opportunityModule } from "#/opportunity/index.ts";
import { cacheServiceLayer } from "#/platform/cache/redis.ts";
import { dbServiceLayer } from "#/platform/db/db-service.ts";
import { mailServiceLayer } from "#/platform/mail/mailer.ts";
import { effectLoggerLayer } from "#/platform/observability/effect-logger.ts";
import { jobQueueServiceLayer } from "#/platform/queue/job-queue.ts";
import { queueServiceLayer } from "#/platform/queue/rabbitmq.ts";
import { storageServiceLayer } from "#/platform/storage/storage-service.ts";
import { profileModule } from "#/profile/index.ts";
import { roleModule } from "#/role/index.ts";
import { sourceModule } from "#/source/index.ts";
import { subscriptionModule } from "#/subscription/index.ts";
import { userModule } from "#/user/index.ts";

const platformBaseLayer = Layer.mergeAll(
	dbServiceLayer,
	cacheServiceLayer,
	queueServiceLayer,
	mailServiceLayer,
	storageServiceLayer,
	effectLoggerLayer,
);

const platformLayer = jobQueueServiceLayer.pipe(
	Layer.provideMerge(platformBaseLayer),
);

const moduleLayer = Layer.mergeAll(
	healthModule.layer,
	activityModule.layer,
	noteModule.layer,
	roleModule.layer,
	newsletterModule.layer,
);

const productBaseLayer = Layer.mergeAll(
	notificationModule.layer,
	opportunityModule.layer,
	profileModule.layer,
).pipe(Layer.provideMerge(subscriptionModule.layer));

const productLayer = Layer.mergeAll(
	sourceModule.layer,
	matchingModule.layer,
).pipe(Layer.provideMerge(productBaseLayer));

export const AppLayer = userModule.layer.pipe(
	Layer.provideMerge(authModule.layer),
	Layer.provideMerge(productLayer),
	Layer.provideMerge(moduleLayer),
	Layer.provideMerge(platformLayer),
);

export const appMemoMap = Layer.makeMemoMapUnsafe();

export const runtime = ManagedRuntime.make(AppLayer, { memoMap: appMemoMap });

export type TAppRuntime = typeof runtime;

export type TAppRuntimeServices = Layer.Success<typeof AppLayer>;
