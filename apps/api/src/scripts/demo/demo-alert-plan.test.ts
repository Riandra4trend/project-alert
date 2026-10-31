import { randomUUID } from "node:crypto";
import {
	ALERT_FREQUENCY,
	DELIVERY_STATUS,
	NOTIFICATION_CHANNEL,
	NOTIFICATION_SKIP_REASON,
	NOTIFICATION_STATUS,
	type TNotificationStatus,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import { NOTIFICATION_POLICY } from "#/notification/domain/notification.ts";
import { notificationKeyOf } from "#/notification/domain/notification-key.ts";
import type {
	TDemoAlertPlan,
	TDemoMatchRef,
} from "#/scripts/demo/demo-alert-parts.ts";
import { demoAlertPlanOf } from "#/scripts/demo/demo-alert-plan.ts";
import { DEMO_MS } from "#/scripts/demo/demo-constants.ts";
import { DEMO_NO_ALERTS } from "#/scripts/demo/demo-persona-kit.ts";

const NOW = new Date("2026-10-26T12:00:00Z");
const USER_ID = "user-1";

const refsAged = (hours: readonly number[]): readonly TDemoMatchRef[] =>
	A.mapWithIndex(hours, (index, age) => ({
		matchId: `match-${index}`,
		opportunityId: `opportunity-${index}`,
		firstSeenAt: new Date(NOW.getTime() - age * DEMO_MS.HOUR),
	}));

const REFS = refsAged([2, 5, 30, 40, 60, 80, 100, 140, 170, 200]);
const idCreate = randomUUID;

const statusCount = (
	plan: TDemoAlertPlan,
	status: TNotificationStatus,
): number =>
	A.filter(plan.notifications, (row): boolean => row.status === status).length;

describe("demoAlertPlanOf", () => {
	it("sends older matches, fails fresh ones on every attempt and skips one", (): void => {
		const plan = demoAlertPlanOf(
			{
				userId: USER_ID,
				frequency: ALERT_FREQUENCY.INSTANT,
				spec: {
					sent: 3,
					failed: 2,
					pending: 0,
					skip: NOTIFICATION_SKIP_REASON.STALE,
				},
			},
			REFS,
			NOW,
			idCreate,
		);

		expect(statusCount(plan, NOTIFICATION_STATUS.SENT)).toBe(3);
		expect(statusCount(plan, NOTIFICATION_STATUS.FAILED)).toBe(2);
		expect(statusCount(plan, NOTIFICATION_STATUS.SKIPPED)).toBe(1);
		expect(
			A.filter(
				plan.deliveries,
				(row): boolean => row.status === DELIVERY_STATUS.FAILED,
			),
		).toHaveLength(2 * NOTIFICATION_POLICY.MAX_ATTEMPTS);
		A.forEach(plan.notifications, (row): void => {
			expect(row.idempotencyKey).toBe(
				notificationKeyOf(
					USER_ID,
					row.opportunityId,
					NOTIFICATION_CHANNEL.EMAIL,
				),
			);
		});
	});

	it("marks digested matches sent before the last digest and keeps newer ones pending", (): void => {
		const plan = demoAlertPlanOf(
			{
				userId: USER_ID,
				frequency: ALERT_FREQUENCY.DAILY,
				spec: { sent: 4, failed: 0, pending: 2, skip: null },
			},
			REFS,
			NOW,
			idCreate,
		);
		const digestAt = plan.lastDigestAt?.getTime() ?? 0;

		expect(statusCount(plan, NOTIFICATION_STATUS.SENT)).toBe(4);
		expect(statusCount(plan, NOTIFICATION_STATUS.PENDING)).toBe(2);
		expect(plan.deliveries).toHaveLength(1);
		A.forEach(plan.notifications, (row): void => {
			const seenAt =
				A.find(
					REFS,
					(ref): boolean => ref.opportunityId === row.opportunityId,
				)?.firstSeenAt.getTime() ?? 0;
			expect(
				row.status === NOTIFICATION_STATUS.SENT
					? seenAt < digestAt
					: seenAt > digestAt,
			).toBe(true);
		});
	});

	it("writes nothing for a persona without alert history", (): void => {
		const plan = demoAlertPlanOf(
			{
				userId: USER_ID,
				frequency: ALERT_FREQUENCY.DAILY,
				spec: DEMO_NO_ALERTS,
			},
			REFS,
			NOW,
			idCreate,
		);

		expect(plan).toEqual({
			deliveries: [],
			notifications: [],
			lastDigestAt: null,
		});
	});
});
