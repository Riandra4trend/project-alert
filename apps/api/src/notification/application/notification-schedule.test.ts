import {
	ALERT_FREQUENCY,
	NOTIFICATION_KIND,
	NOTIFICATION_STATUS,
} from "@app/schemas";
import { Effect, Layer } from "effect";
import { describe, expect, it, type Mock, vi } from "vitest";
import type { TNotificationRepoId } from "#/notification/domain/notification.ts";
import type { TNotificationPreferenceRepoId } from "#/notification/domain/notification-preference.ts";
import type { TJobQueueServiceId } from "#/platform/queue/job-queue.ts";
import type { TEntitlementServiceId } from "#/subscription/index.ts";
import {
	grantOf,
	NOW,
	preferenceOf,
	succeeding,
} from "#/notification/application/notification-fixtures.test-support.ts";
import {
	entitlementLayer,
	notificationRepoLayer,
	preferenceRepoLayer,
	queueLayer,
} from "#/notification/application/notification-fakes.test-support.ts";
import { notificationSchedule } from "#/notification/application/notification-schedule.ts";
import type { TNotificationDraft } from "#/notification/domain/notification-view.ts";
import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";

const ALERT = { opportunityId: "opp-1", matchId: "match-1", score: 90 };

const instantUser = "instant";
const digestUser = "digest";
const freeUser = "free";
const pausedUser = "paused";

type TServices =
	| TEntitlementServiceId
	| TNotificationPreferenceRepoId
	| TNotificationRepoId
	| TJobQueueServiceId;

const setup = (insertMany: Mock, publish: Mock): Layer.Layer<TServices> =>
	Layer.mergeAll(
		entitlementLayer([
			grantOf({}, instantUser),
			grantOf({ instantAlerts: false }, digestUser),
			grantOf({ alerts: false, instantAlerts: false }, freeUser),
			grantOf({}, pausedUser),
		]),
		preferenceRepoLayer({
			findByUsers: succeeding(
				new Map([
					[instantUser, preferenceOf({ userId: instantUser })],
					[digestUser, preferenceOf({ userId: digestUser })],
					[
						pausedUser,
						preferenceOf({
							userId: pausedUser,
							frequency: ALERT_FREQUENCY.DAILY,
							pausedUntil: new Date(NOW.getTime() + 60_000),
						}),
					],
				]),
			),
		}),
		notificationRepoLayer({ insertMany }),
		queueLayer(publish),
	);

describe("notificationSchedule", () => {
	it("routes instant, digest and skipped users and counts duplicates", async (): Promise<void> => {
		const insertMany = vi.fn((drafts: readonly TNotificationDraft[]) =>
			Effect.succeed(
				drafts
					.filter(
						(draft) =>
							draft.userId !== digestUser || draft.opportunityId === "opp-1",
					)
					.slice(0, 2)
					.map((draft, index) => ({
						id: `n-${index}`,
						userId: draft.userId,
						kind: draft.kind,
					})),
			),
		);
		const publish = succeeding(undefined);
		const alerts = [
			{ ...ALERT, userId: instantUser },
			{ ...ALERT, userId: digestUser },
			{ ...ALERT, userId: digestUser, opportunityId: "opp-2" },
			{ ...ALERT, userId: freeUser },
			{ ...ALERT, userId: pausedUser },
		];

		const outcome = await Effect.runPromise(
			notificationSchedule(alerts, NOW).pipe(
				Effect.provide(setup(insertMany, publish)),
			),
		);

		const drafts = insertMany.mock
			.calls[0]?.[0] as readonly TNotificationDraft[];
		expect(drafts).toHaveLength(3);
		expect(drafts[0]).toMatchObject({
			userId: instantUser,
			kind: NOTIFICATION_KIND.INSTANT,
			status: NOTIFICATION_STATUS.QUEUED,
			idempotencyKey: `${instantUser}:opp-1:email`,
		});
		expect(drafts[1]).toMatchObject({
			userId: digestUser,
			kind: NOTIFICATION_KIND.DIGEST,
			status: NOTIFICATION_STATUS.PENDING,
		});
		expect(outcome).toEqual({
			queuedInstant: 1,
			pendingDigest: 1,
			skipped: 2,
			duplicates: 1,
		});
		expect(publish).toHaveBeenCalledTimes(1);
		expect(publish).toHaveBeenCalledWith(QUEUE_NAME.NOTIFICATION_DELIVER, {
			notificationId: "n-0",
			requestedAt: NOW.toISOString(),
		});
	});

	it("uses a daily digest when a user has no preference row", async (): Promise<void> => {
		const insertMany = vi.fn((drafts: readonly TNotificationDraft[]) =>
			Effect.succeed(
				drafts.map((draft) => ({
					id: "n",
					userId: draft.userId,
					kind: draft.kind,
				})),
			),
		);
		const layer = Layer.mergeAll(
			entitlementLayer([grantOf({}, "fresh")]),
			preferenceRepoLayer({ findByUsers: succeeding(new Map()) }),
			notificationRepoLayer({ insertMany }),
			queueLayer(succeeding(undefined)),
		);

		const outcome = await Effect.runPromise(
			notificationSchedule([{ ...ALERT, userId: "fresh" }], NOW).pipe(
				Effect.provide(layer),
			),
		);

		expect(outcome.pendingDigest).toBe(1);
	});

	it("does nothing for an empty batch", async (): Promise<void> => {
		const outcome = await Effect.runPromise(
			notificationSchedule([], NOW).pipe(
				Effect.provide(setup(vi.fn(), vi.fn())),
			),
		);

		expect(outcome).toEqual({
			queuedInstant: 0,
			pendingDigest: 0,
			skipped: 0,
			duplicates: 0,
		});
	});
});
