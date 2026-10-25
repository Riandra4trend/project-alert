import type { TCache, TCacheClient } from "@app/cache";
import { Effect, Layer } from "effect";
import { type Mock, vi } from "vitest";
import {
	grantOf,
	USER_ID,
} from "#/notification/application/notification-fixtures.test-support.ts";
import {
	NotificationRepo,
	type TNotificationRepo,
	type TNotificationRepoId,
} from "#/notification/domain/notification.ts";
import {
	NotificationPreferenceRepo,
	type TNotificationPreferenceRepo,
	type TNotificationPreferenceRepoId,
} from "#/notification/domain/notification-preference.ts";
import {
	NotificationSender,
	type TNotificationSender,
	type TNotificationSenderId,
} from "#/notification/domain/notification-sender.ts";
import { CacheService, type TCacheServiceId } from "#/platform/cache/redis.ts";
import {
	JobQueueService,
	type TJobQueueService,
	type TJobQueueServiceId,
} from "#/platform/queue/job-queue.ts";
import {
	EntitlementService,
	type TEntitlementGrant,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

const unused = (): never => {
	throw new Error("unexpected call");
};

export const notificationRepoLayer = (
	overrides: Partial<TNotificationRepo>,
): Layer.Layer<TNotificationRepoId> =>
	Layer.succeed(
		NotificationRepo,
		NotificationRepo.of({
			insertMany: unused,
			claim: unused,
			alertView: unused,
			skip: unused,
			toDigest: unused,
			markSent: unused,
			markRetry: unused,
			markFailed: unused,
			deliveryRecord: unused,
			digestCandidates: unused,
			digestClaim: unused,
			digestRelease: unused,
			staleQueued: unused,
			retry: unused,
			exists: unused,
			history: unused,
			adminList: unused,
			adminFind: unused,
			counts: unused,
			...overrides,
		}),
	);

export const preferenceRepoLayer = (
	overrides: Partial<TNotificationPreferenceRepo>,
): Layer.Layer<TNotificationPreferenceRepoId> =>
	Layer.succeed(
		NotificationPreferenceRepo,
		NotificationPreferenceRepo.of({
			findByUser: unused,
			findByUsers: unused,
			ensure: unused,
			upsert: unused,
			disableByToken: unused,
			digestMark: unused,
			...overrides,
		}),
	);

export const entitlementLayer = (
	grants: readonly TEntitlementGrant[],
): Layer.Layer<TEntitlementServiceId> =>
	Layer.succeed(
		EntitlementService,
		EntitlementService.of({
			forUser: (userId) =>
				Effect.succeed(
					grants.find((grant) => grant.userId === userId) ??
						grantOf({ alerts: false, instantAlerts: false }, userId ?? USER_ID),
				),
			forUsers: (userIds) =>
				Effect.succeed(
					new Map(
						grants
							.filter((grant) => userIds.includes(grant.userId ?? ""))
							.map((grant) => [grant.userId ?? "", grant] as const),
					),
				),
		}),
	);

export const senderLayer = (
	overrides: Partial<TNotificationSender>,
): Layer.Layer<TNotificationSenderId> =>
	Layer.succeed(
		NotificationSender,
		NotificationSender.of({ alert: unused, digest: unused, ...overrides }),
	);

export const queueLayer = (publish: Mock): Layer.Layer<TJobQueueServiceId> =>
	Layer.succeed(
		JobQueueService,
		JobQueueService.of({ publish: publish as TJobQueueService["publish"] }),
	);

export const cacheLayer = (count: number): Layer.Layer<TCacheServiceId> =>
	Layer.succeed(
		CacheService,
		CacheService.of({
			client: {
				incr: vi.fn().mockResolvedValue(count),
				expire: vi.fn().mockResolvedValue(1),
			} as unknown as TCacheClient,
			cache: {} as TCache,
		}),
	);
