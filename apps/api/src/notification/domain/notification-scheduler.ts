import { Context, type Effect } from "effect";
import type { EDatabase, EQueue } from "#/shared/errors.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TMatchedAlert = {
	userId: string;
	opportunityId: string;
	matchId: string;
	score: number;
};

export type TScheduleOutcome = {
	queuedInstant: number;
	pendingDigest: number;
	skipped: number;
	duplicates: number;
};

export type TNotificationScheduler = {
	scheduleMatches: (
		alerts: readonly TMatchedAlert[],
	) => Effect.Effect<TScheduleOutcome, EDatabase | EQueue>;
};

export type TNotificationSchedulerId = TServiceId<
	typeof REPO_TAG.NOTIFICATION_SCHEDULER
>;

export const NotificationScheduler = Context.Service<
	TNotificationSchedulerId,
	TNotificationScheduler
>(REPO_TAG.NOTIFICATION_SCHEDULER);
