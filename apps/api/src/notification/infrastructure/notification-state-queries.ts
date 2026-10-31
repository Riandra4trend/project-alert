import { A } from "@mobily/ts-belt";
import { NOTIFICATION_KIND, NOTIFICATION_STATUS } from "@app/schemas";
import { and, eq, inArray, lt, type SQL, sql } from "drizzle-orm";
import { Effect } from "effect";
import type { TNotificationRepo } from "#/notification/domain/notification.ts";
import type { TDb } from "#/platform/db/client.ts";
import {
	notification,
	notificationDelivery,
} from "#/platform/db/tables/notification.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";

type TStateQueries = Pick<
	TNotificationRepo,
	| "insertMany"
	| "claim"
	| "skip"
	| "toDigest"
	| "markSent"
	| "markRetry"
	| "markFailed"
	| "deliveryRecord"
	| "staleQueued"
	| "retry"
	| "exists"
>;

const run = <A>(work: () => Promise<A>): Effect.Effect<A, EDatabase> =>
	Effect.tryPromise({ try: work, catch: (cause) => new EDatabase({ cause }) });

const idsWhere = (ids: readonly string[]): SQL =>
	inArray(notification.id, [...ids]);

export const notificationStateQueries = (db: TDb): TStateQueries => ({
	insertMany: (drafts) =>
		run(() =>
			dbActive(db)
				.insert(notification)
				.values([...drafts])
				.onConflictDoNothing({ target: notification.idempotencyKey })
				.returning({
					id: notification.id,
					userId: notification.userId,
					kind: notification.kind,
				}),
		),

	claim: (id) =>
		run(async () => {
			const [row] = await dbActive(db)
				.update(notification)
				.set({ status: NOTIFICATION_STATUS.SENDING, updatedAt: new Date() })
				.where(
					and(
						eq(notification.id, id),
						inArray(notification.status, [
							NOTIFICATION_STATUS.QUEUED,
							NOTIFICATION_STATUS.FAILED,
						]),
					),
				)
				.returning();
			return row ?? null;
		}),

	skip: (ids, reason) =>
		A.isEmpty(ids)
			? Effect.void
			: run(async () => {
					await dbActive(db)
						.update(notification)
						.set({
							status: NOTIFICATION_STATUS.SKIPPED,
							skipReason: reason,
							updatedAt: new Date(),
						})
						.where(idsWhere(ids));
				}),

	toDigest: (id) =>
		run(async () => {
			await dbActive(db)
				.update(notification)
				.set({
					status: NOTIFICATION_STATUS.PENDING,
					kind: NOTIFICATION_KIND.DIGEST,
					updatedAt: new Date(),
				})
				.where(eq(notification.id, id));
		}),

	markSent: (ids, deliveryId, at) =>
		run(async () => {
			await dbActive(db)
				.update(notification)
				.set({
					status: NOTIFICATION_STATUS.SENT,
					sentAt: at,
					deliveryId,
					lastError: null,
					attempts: sql`${notification.attempts} + 1`,
					updatedAt: at,
				})
				.where(idsWhere(ids));
		}),

	markRetry: (id, attempts, error) =>
		run(async () => {
			await dbActive(db)
				.update(notification)
				.set({
					status: NOTIFICATION_STATUS.QUEUED,
					attempts,
					lastError: error,
					updatedAt: new Date(),
				})
				.where(eq(notification.id, id));
		}),

	markFailed: (id, attempts, error) =>
		run(async () => {
			await dbActive(db)
				.update(notification)
				.set({
					status: NOTIFICATION_STATUS.FAILED,
					attempts,
					lastError: error,
					updatedAt: new Date(),
				})
				.where(eq(notification.id, id));
		}),

	deliveryRecord: (draft) =>
		run(async () => {
			const [row] = await dbActive(db)
				.insert(notificationDelivery)
				.values(draft)
				.returning({ id: notificationDelivery.id });
			return row.id;
		}),

	staleQueued: (before, limit) =>
		run(async () => {
			const stale = dbActive(db)
				.select({ id: notification.id })
				.from(notification)
				.where(
					and(
						eq(notification.status, NOTIFICATION_STATUS.QUEUED),
						lt(notification.updatedAt, before),
					),
				)
				.limit(limit);
			const rows = await dbActive(db)
				.update(notification)
				.set({ updatedAt: new Date() })
				.where(
					and(
						inArray(notification.id, stale),
						eq(notification.status, NOTIFICATION_STATUS.QUEUED),
					),
				)
				.returning({ id: notification.id });
			return A.map(rows, (row): string => row.id);
		}),

	retry: (id) =>
		run(async () => {
			const rows = await dbActive(db)
				.update(notification)
				.set({
					status: NOTIFICATION_STATUS.QUEUED,
					attempts: 0,
					lastError: null,
					skipReason: null,
					updatedAt: new Date(),
				})
				.where(
					and(
						eq(notification.id, id),
						eq(notification.status, NOTIFICATION_STATUS.FAILED),
					),
				)
				.returning({ id: notification.id });
			return rows.length > 0;
		}),

	exists: (id) =>
		run(async () => {
			const rows = await dbActive(db)
				.select({ id: notification.id })
				.from(notification)
				.where(eq(notification.id, id))
				.limit(1);
			return rows.length > 0;
		}),
});
