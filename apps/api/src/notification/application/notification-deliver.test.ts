import {
	DELIVERY_STATUS,
	NOTIFICATION_SKIP_REASON,
	OPPORTUNITY_STATUS,
} from "@app/schemas";
import { Effect, Exit, Layer } from "effect";
import { describe, expect, it, type Mock, vi } from "vitest";
import {
	DELIVER_OUTCOME,
	type TDeliverOutcome,
} from "#/notification/application/alert-attempt.ts";
import type { EDatabase } from "#/shared/errors.ts";
import {
	alertViewOf,
	grantOf,
	NOTIFICATION_ID,
	NOW,
	notificationRowOf,
	preferenceOf,
	succeeding,
} from "#/notification/application/notification-fixtures.test-support.ts";
import {
	cacheLayer,
	entitlementLayer,
	notificationRepoLayer,
	preferenceRepoLayer,
	senderLayer,
} from "#/notification/application/notification-fakes.test-support.ts";
import { notificationDeliver } from "#/notification/application/notification-deliver.ts";
import type { TNotificationRepo } from "#/notification/domain/notification.ts";
import { ENotificationSend } from "#/notification/domain/notification-sender.ts";
import type { TEntitlementGrant } from "#/subscription/index.ts";

const JOB = { notificationId: NOTIFICATION_ID, requestedAt: NOW.toISOString() };

type TScenario = {
	repo?: Partial<TNotificationRepo>;
	grant?: TEntitlementGrant;
	alert?: Mock;
	capCount?: number;
};

const repoBase = (): Partial<TNotificationRepo> => ({
	claim: succeeding(notificationRowOf()),
	alertView: succeeding(alertViewOf()),
	skip: succeeding(undefined),
	toDigest: succeeding(undefined),
	markSent: succeeding(undefined),
	markRetry: succeeding(undefined),
	markFailed: succeeding(undefined),
	deliveryRecord: succeeding("delivery-1"),
});

const deliver = (
	scenario: TScenario,
): Effect.Effect<TDeliverOutcome, EDatabase | ENotificationSend> =>
	notificationDeliver(JOB, NOW).pipe(
		Effect.provide(
			Layer.mergeAll(
				notificationRepoLayer(scenario.repo ?? repoBase()),
				preferenceRepoLayer({ ensure: succeeding(preferenceOf()) }),
				entitlementLayer([scenario.grant ?? grantOf()]),
				senderLayer({ alert: scenario.alert ?? succeeding(undefined) }),
				cacheLayer(scenario.capCount ?? 1),
			),
		),
	);

const failing = (): Mock =>
	vi
		.fn()
		.mockReturnValue(
			Effect.fail(new ENotificationSend({ message: "smtp down" })),
		);

describe("notificationDeliver", () => {
	it("ignores a notification that cannot be claimed", async (): Promise<void> => {
		const alert = succeeding(undefined);
		const outcome = await Effect.runPromise(
			deliver({ repo: { claim: succeeding(null) }, alert }),
		);

		expect(outcome).toBe(DELIVER_OUTCOME.IGNORED);
		expect(alert).not.toHaveBeenCalled();
	});

	it("sends once and marks the notification sent", async (): Promise<void> => {
		const repo = repoBase();
		const alert = succeeding(undefined);
		const outcome = await Effect.runPromise(deliver({ repo, alert }));

		expect(outcome).toBe(DELIVER_OUTCOME.SENT);
		expect(alert).toHaveBeenCalledTimes(1);
		expect(repo.deliveryRecord).toHaveBeenCalledWith(
			expect.objectContaining({
				status: DELIVERY_STATUS.SUCCEEDED,
				attempt: 1,
			}),
		);
		expect(repo.markSent).toHaveBeenCalledWith(
			[NOTIFICATION_ID],
			"delivery-1",
			NOW,
		);
	});

	it("skips when the plan no longer includes alerts", async (): Promise<void> => {
		const repo = repoBase();
		const alert = succeeding(undefined);
		const outcome = await Effect.runPromise(
			deliver({ repo, alert, grant: grantOf({ alerts: false }) }),
		);

		expect(outcome).toBe(DELIVER_OUTCOME.SKIPPED);
		expect(repo.skip).toHaveBeenCalledWith(
			[NOTIFICATION_ID],
			NOTIFICATION_SKIP_REASON.NOT_ENTITLED,
		);
		expect(alert).not.toHaveBeenCalled();
	});

	it("skips an opportunity that closed after matching", async (): Promise<void> => {
		const repo = {
			...repoBase(),
			alertView: succeeding(
				alertViewOf({
					opportunity: {
						...alertViewOf().opportunity,
						status: OPPORTUNITY_STATUS.CLOSED,
					},
				}),
			),
		};
		await Effect.runPromise(deliver({ repo }));

		expect(repo.skip).toHaveBeenCalledWith(
			[NOTIFICATION_ID],
			NOTIFICATION_SKIP_REASON.OPPORTUNITY_UNAVAILABLE,
		);
	});

	it("moves to the digest when the daily cap is reached", async (): Promise<void> => {
		const repo = repoBase();
		const alert = succeeding(undefined);
		const outcome = await Effect.runPromise(
			deliver({ repo, alert, capCount: 21 }),
		);

		expect(outcome).toBe(DELIVER_OUTCOME.DIGEST);
		expect(repo.toDigest).toHaveBeenCalledWith(NOTIFICATION_ID);
		expect(alert).not.toHaveBeenCalled();
	});

	it("records a failure and rethrows so the queue retries", async (): Promise<void> => {
		const repo = repoBase();
		const exit = await Effect.runPromiseExit(
			deliver({ repo, alert: failing() }),
		);

		expect(Exit.isFailure(exit)).toBe(true);
		expect(repo.deliveryRecord).toHaveBeenCalledWith(
			expect.objectContaining({
				status: DELIVERY_STATUS.FAILED,
				error: "smtp down",
			}),
		);
		expect(repo.markRetry).toHaveBeenCalledWith(
			NOTIFICATION_ID,
			1,
			"smtp down",
		);
		expect(repo.markFailed).not.toHaveBeenCalled();
	});

	it("marks failed without rethrowing at the last attempt", async (): Promise<void> => {
		const repo = {
			...repoBase(),
			claim: succeeding(notificationRowOf({ attempts: 3 })),
		};
		const outcome = await Effect.runPromise(
			deliver({ repo, alert: failing() }),
		);

		expect(outcome).toBe(DELIVER_OUTCOME.FAILED);
		expect(repo.markFailed).toHaveBeenCalledWith(
			NOTIFICATION_ID,
			4,
			"smtp down",
		);
		expect(repo.markRetry).not.toHaveBeenCalled();
	});
});
