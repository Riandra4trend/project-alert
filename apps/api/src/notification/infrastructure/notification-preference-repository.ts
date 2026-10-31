import { A } from "@mobily/ts-belt";
import { eq, inArray } from "drizzle-orm";
import { Effect, Layer } from "effect";
import {
	NotificationPreferenceRepo,
	type TNotificationPreferenceRepo,
	type TNotificationPreferenceRow,
} from "#/notification/domain/notification-preference.ts";
import { DbService } from "#/platform/db/db-service.ts";
import { notificationPreference } from "#/platform/db/tables/notification.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";

const run = <A>(work: () => Promise<A>): Effect.Effect<A, EDatabase> =>
	Effect.tryPromise({ try: work, catch: (cause) => new EDatabase({ cause }) });

export const notificationPreferenceRepoLayer = Layer.effect(
	NotificationPreferenceRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const findByUser: TNotificationPreferenceRepo["findByUser"] = (userId) =>
			run(async () => {
				const [row] = await dbActive(db)
					.select()
					.from(notificationPreference)
					.where(eq(notificationPreference.userId, userId))
					.limit(1);
				return row ?? null;
			});

		const findByUsers: TNotificationPreferenceRepo["findByUsers"] = (
			userIds,
		) =>
			A.isEmpty(userIds)
				? Effect.succeed(new Map())
				: run(async () => {
						const rows = await dbActive(db)
							.select()
							.from(notificationPreference)
							.where(inArray(notificationPreference.userId, [...userIds]));
						return new Map(
							A.map(
								rows,
								(row): readonly [string, TNotificationPreferenceRow] => [
									row.userId,
									row,
								],
							),
						);
					});

		const ensure: TNotificationPreferenceRepo["ensure"] = (
			userId,
			unsubscribeToken,
		) =>
			run(async () => {
				await dbActive(db)
					.insert(notificationPreference)
					.values({ userId, unsubscribeToken })
					.onConflictDoNothing({ target: notificationPreference.userId });
				const [row] = await dbActive(db)
					.select()
					.from(notificationPreference)
					.where(eq(notificationPreference.userId, userId))
					.limit(1);
				return row;
			});

		const upsert: TNotificationPreferenceRepo["upsert"] = (
			userId,
			input,
			unsubscribeToken,
		) => {
			const values = {
				emailEnabled: input.emailEnabled,
				frequency: input.frequency,
				digestHour: input.digestHour,
				digestWeekday: input.digestWeekday,
				timezone: input.timezone,
				pausedUntil:
					input.pausedUntil === null ? null : new Date(input.pausedUntil),
				dailyCap: input.dailyCap,
				updatedAt: new Date(),
			};
			return run(async () => {
				const [row] = await dbActive(db)
					.insert(notificationPreference)
					.values({ ...values, userId, unsubscribeToken })
					.onConflictDoUpdate({
						target: notificationPreference.userId,
						set: values,
					})
					.returning();
				return row;
			});
		};

		const disableByToken: TNotificationPreferenceRepo["disableByToken"] = (
			token,
		) =>
			run(async () => {
				const rows = await dbActive(db)
					.update(notificationPreference)
					.set({ emailEnabled: false, updatedAt: new Date() })
					.where(eq(notificationPreference.unsubscribeToken, token))
					.returning({ userId: notificationPreference.userId });
				return rows.length > 0;
			});

		const digestMark: TNotificationPreferenceRepo["digestMark"] = (
			userId,
			at,
		) =>
			run(async () => {
				await dbActive(db)
					.update(notificationPreference)
					.set({ lastDigestAt: at })
					.where(eq(notificationPreference.userId, userId));
			});

		return NotificationPreferenceRepo.of({
			findByUser,
			findByUsers,
			ensure,
			upsert,
			disableByToken,
			digestMark,
		});
	}),
);
