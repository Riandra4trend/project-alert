import type {
	TNotificationAdminListInput,
	TNotificationListInput,
	TNotificationSkipReason,
} from "@app/schemas";
import { Context, type Effect } from "effect";
import type {
	TAlertView,
	TDeliveryDraft,
	TDigestCandidate,
	TNotificationCounts,
	TNotificationDraft,
	TNotificationInserted,
	TNotificationListRow,
	TNotificationRow,
} from "#/notification/domain/notification-view.ts";
import type { EDatabase } from "#/shared/errors.ts";
import type { TRowPage } from "#/shared/pagination.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export const NOTIFICATION_POLICY = {
	MAX_ATTEMPTS: 4,
	DIGEST_LIMIT: 20,
	INSTANT_MAX_AGE_MS: 86_400_000,
	QUEUED_STALE_MS: 600_000,
	SWEEP_BATCH: 200,
	CAP_TTL_SECONDS: 172_800,
} as const;

export type TNotificationRepo = {
	insertMany: (
		drafts: readonly TNotificationDraft[],
	) => Effect.Effect<readonly TNotificationInserted[], EDatabase>;
	claim: (id: string) => Effect.Effect<TNotificationRow | null, EDatabase>;
	alertView: (id: string) => Effect.Effect<TAlertView | null, EDatabase>;
	skip: (
		ids: readonly string[],
		reason: TNotificationSkipReason,
	) => Effect.Effect<void, EDatabase>;
	toDigest: (id: string) => Effect.Effect<void, EDatabase>;
	markSent: (
		ids: readonly string[],
		deliveryId: string,
		at: Date,
	) => Effect.Effect<void, EDatabase>;
	markRetry: (
		id: string,
		attempts: number,
		error: string,
	) => Effect.Effect<void, EDatabase>;
	markFailed: (
		id: string,
		attempts: number,
		error: string,
	) => Effect.Effect<void, EDatabase>;
	deliveryRecord: (draft: TDeliveryDraft) => Effect.Effect<string, EDatabase>;
	digestCandidates: () => Effect.Effect<readonly TDigestCandidate[], EDatabase>;
	digestClaim: (
		userId: string,
		limit: number,
	) => Effect.Effect<readonly TAlertView[], EDatabase>;
	digestRelease: (
		ids: readonly string[],
		error: string,
	) => Effect.Effect<void, EDatabase>;
	staleQueued: (
		before: Date,
		limit: number,
	) => Effect.Effect<readonly string[], EDatabase>;
	retry: (id: string) => Effect.Effect<boolean, EDatabase>;
	exists: (id: string) => Effect.Effect<boolean, EDatabase>;
	history: (
		userId: string,
		input: TNotificationListInput,
	) => Effect.Effect<TRowPage<TNotificationListRow>, EDatabase>;
	adminList: (
		input: TNotificationAdminListInput,
	) => Effect.Effect<TRowPage<TNotificationListRow>, EDatabase>;
	adminFind: (
		id: string,
	) => Effect.Effect<TNotificationListRow | null, EDatabase>;
	counts: (since: Date) => Effect.Effect<TNotificationCounts, EDatabase>;
};

export type TNotificationRepoId = TServiceId<typeof REPO_TAG.NOTIFICATION>;

export const NotificationRepo = Context.Service<
	TNotificationRepoId,
	TNotificationRepo
>(REPO_TAG.NOTIFICATION);
