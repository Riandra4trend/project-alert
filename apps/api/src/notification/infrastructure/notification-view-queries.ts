import { A } from "@mobily/ts-belt";
import { NOTIFICATION_KIND, NOTIFICATION_STATUS } from "@app/schemas";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { Effect } from "effect";
import type { TNotificationRepo } from "#/notification/domain/notification.ts";
import type { TAlertView } from "#/notification/domain/notification-view.ts";
import type { TDb } from "#/platform/db/client.ts";
import { user } from "#/platform/db/tables/auth.ts";
import {
	notification,
	notificationPreference,
	opportunityMatch,
} from "#/platform/db/tables/notification.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { source } from "#/platform/db/tables/source.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { ROW_LOCK } from "#/shared/row-lock.ts";
import { EDatabase } from "#/shared/errors.ts";

type TViewQueries = Pick<
	TNotificationRepo,
	"alertView" | "digestClaim" | "digestRelease" | "digestCandidates"
>;

const run = <A>(work: () => Promise<A>): Effect.Effect<A, EDatabase> =>
	Effect.tryPromise({ try: work, catch: (cause) => new EDatabase({ cause }) });

const VIEW_COLUMNS = {
	notificationId: notification.id,
	userId: notification.userId,
	userEmail: user.email,
	userName: user.name,
	createdAt: notification.createdAt,
	score: opportunityMatch.score,
	reasons: opportunityMatch.reasons,
	opportunity: {
		id: opportunity.id,
		title: opportunity.title,
		type: opportunity.type,
		organizationName: opportunity.organizationName,
		canonicalUrl: opportunity.canonicalUrl,
		locationText: opportunity.locationText,
		remoteType: opportunity.remoteType,
		compensationMin: opportunity.compensationMin,
		compensationMax: opportunity.compensationMax,
		compensationCurrency: opportunity.compensationCurrency,
		compensationPeriod: opportunity.compensationPeriod,
		compensationText: opportunity.compensationText,
		status: opportunity.status,
		hiddenAt: opportunity.hiddenAt,
		duplicateOfId: opportunity.duplicateOfId,
		applicationDeadline: opportunity.applicationDeadline,
		sourceName: source.name,
		sourceAttribution: source.attribution,
	},
};

const viewsWhere = async (
	db: TDb,
	ids: readonly string[],
): Promise<readonly TAlertView[]> => {
	const rows = await dbActive(db)
		.select(VIEW_COLUMNS)
		.from(notification)
		.innerJoin(user, eq(user.id, notification.userId))
		.innerJoin(opportunity, eq(opportunity.id, notification.opportunityId))
		.innerJoin(source, eq(source.id, opportunity.sourceId))
		.leftJoin(opportunityMatch, eq(opportunityMatch.id, notification.matchId))
		.where(inArray(notification.id, [...ids]))
		.orderBy(
			sql`${opportunityMatch.score} desc nulls last`,
			desc(notification.createdAt),
		);
	return A.map(
		rows,
		(row): TAlertView => ({ ...row, reasons: row.reasons ?? [] }),
	);
};

const pendingDigestWhere = and(
	eq(notification.status, NOTIFICATION_STATUS.PENDING),
	eq(notification.kind, NOTIFICATION_KIND.DIGEST),
);

export const notificationViewQueries = (db: TDb): TViewQueries => ({
	alertView: (id) =>
		run(async () => {
			const [view] = await viewsWhere(db, [id]);
			return view ?? null;
		}),

	digestClaim: (userId, limit) =>
		run(async () => {
			const picked = dbActive(db)
				.select({ id: notification.id })
				.from(notification)
				.leftJoin(
					opportunityMatch,
					eq(opportunityMatch.id, notification.matchId),
				)
				.where(and(eq(notification.userId, userId), pendingDigestWhere))
				.orderBy(
					sql`${opportunityMatch.score} desc nulls last`,
					desc(notification.createdAt),
				)
				.limit(limit)
				.for(ROW_LOCK.UPDATE, { of: notification, skipLocked: true });
			const claimed = await dbActive(db)
				.update(notification)
				.set({ status: NOTIFICATION_STATUS.SENDING, updatedAt: new Date() })
				.where(and(inArray(notification.id, picked), pendingDigestWhere))
				.returning({ id: notification.id });
			return A.isEmpty(claimed)
				? []
				: viewsWhere(
						db,
						A.map(claimed, (row): string => row.id),
					);
		}),

	digestRelease: (ids, error) =>
		A.isEmpty(ids)
			? Effect.void
			: run(async () => {
					await dbActive(db)
						.update(notification)
						.set({
							status: NOTIFICATION_STATUS.PENDING,
							lastError: error,
							attempts: sql`${notification.attempts} + 1`,
							updatedAt: new Date(),
						})
						.where(inArray(notification.id, [...ids]));
				}),

	digestCandidates: () =>
		run(async () => {
			const users = await dbActive(db)
				.selectDistinct({ userId: notification.userId })
				.from(notification)
				.where(pendingDigestWhere);
			const userIds = A.map(users, (row): string => row.userId);
			const preferences = A.isEmpty(userIds)
				? []
				: await dbActive(db)
						.select()
						.from(notificationPreference)
						.where(inArray(notificationPreference.userId, [...userIds]));
			const byUser = new Map(
				A.map(preferences, (row) => [row.userId, row] as const),
			);
			return A.map(userIds, (userId) => ({
				userId,
				preference: byUser.get(userId) ?? null,
			}));
		}),
});
