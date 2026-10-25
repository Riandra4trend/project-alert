import { A } from "@mobily/ts-belt";
import {
	DELIVERY_STATUS,
	NOTIFICATION_KIND,
	NOTIFICATION_STATUS,
	type TNotificationStatus,
} from "@app/schemas";
import { and, count, desc, eq, gte, type SQL } from "drizzle-orm";
import { Effect } from "effect";
import type { TNotificationRepo } from "#/notification/domain/notification.ts";
import type { TNotificationListRow } from "#/notification/domain/notification-view.ts";
import type { TDb } from "#/platform/db/client.ts";
import { user } from "#/platform/db/tables/auth.ts";
import {
	notification,
	notificationDelivery,
	opportunityMatch,
} from "#/platform/db/tables/notification.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";
import { offsetFor, type TRowPage } from "#/shared/pagination.ts";

type TListQueries = Pick<
	TNotificationRepo,
	"history" | "adminList" | "adminFind" | "counts"
>;

type TPageRequest = {
	page: number;
	pageSize: number;
};

const run = <A>(work: () => Promise<A>): Effect.Effect<A, EDatabase> =>
	Effect.tryPromise({ try: work, catch: (cause) => new EDatabase({ cause }) });

const LIST_COLUMNS = {
	id: notification.id,
	userId: notification.userId,
	opportunityId: notification.opportunityId,
	matchId: notification.matchId,
	channel: notification.channel,
	kind: notification.kind,
	status: notification.status,
	skipReason: notification.skipReason,
	idempotencyKey: notification.idempotencyKey,
	attempts: notification.attempts,
	lastError: notification.lastError,
	deliveryId: notification.deliveryId,
	sentAt: notification.sentAt,
	createdAt: notification.createdAt,
	updatedAt: notification.updatedAt,
	opportunityTitle: opportunity.title,
	opportunityType: opportunity.type,
	organizationName: opportunity.organizationName,
	score: opportunityMatch.score,
	userEmail: user.email,
};

const statusWhere = (
	status: TNotificationStatus | undefined,
): SQL | undefined =>
	status === undefined ? undefined : eq(notification.status, status);

const listPage = async (
	db: TDb,
	where: SQL | undefined,
	request: TPageRequest,
): Promise<TRowPage<TNotificationListRow>> => {
	const [items, [{ value: total }]] = await Promise.all([
		dbActive(db)
			.select(LIST_COLUMNS)
			.from(notification)
			.innerJoin(user, eq(user.id, notification.userId))
			.innerJoin(opportunity, eq(opportunity.id, notification.opportunityId))
			.leftJoin(opportunityMatch, eq(opportunityMatch.id, notification.matchId))
			.where(where)
			.orderBy(desc(notification.createdAt))
			.limit(request.pageSize)
			.offset(offsetFor(request)),
		dbActive(db).select({ value: count() }).from(notification).where(where),
	]);
	return { items, total };
};

const countOf = async (
	db: TDb,
	table:
		| typeof notification
		| typeof notificationDelivery
		| typeof opportunityMatch,
	where: SQL | undefined,
): Promise<number> => {
	const [{ value }] = await dbActive(db)
		.select({ value: count() })
		.from(table)
		.where(where);
	return value;
};

export const notificationListQueries = (db: TDb): TListQueries => ({
	history: (userId, input) =>
		run(() =>
			listPage(
				db,
				and(eq(notification.userId, userId), statusWhere(input.status)),
				input,
			),
		),

	adminList: (input) =>
		run(() =>
			listPage(
				db,
				and(
					statusWhere(input.status),
					input.userId === undefined
						? undefined
						: eq(notification.userId, input.userId),
				),
				input,
			),
		),

	adminFind: (id) =>
		run(async () => {
			const { items } = await listPage(db, eq(notification.id, id), {
				page: 1,
				pageSize: 1,
			});
			return A.head(items) ?? null;
		}),

	counts: (since) =>
		run(async () => {
			const [byStatus, deliveries, failures, pendingDigest, queued, matches] =
				await Promise.all([
					dbActive(db)
						.select({ key: notification.status, count: count() })
						.from(notification)
						.where(gte(notification.createdAt, since))
						.groupBy(notification.status),
					countOf(
						db,
						notificationDelivery,
						gte(notificationDelivery.createdAt, since),
					),
					countOf(
						db,
						notificationDelivery,
						and(
							gte(notificationDelivery.createdAt, since),
							eq(notificationDelivery.status, DELIVERY_STATUS.FAILED),
						),
					),
					countOf(
						db,
						notification,
						and(
							eq(notification.status, NOTIFICATION_STATUS.PENDING),
							eq(notification.kind, NOTIFICATION_KIND.DIGEST),
						),
					),
					countOf(
						db,
						notification,
						eq(notification.status, NOTIFICATION_STATUS.QUEUED),
					),
					countOf(db, opportunityMatch, gte(opportunityMatch.createdAt, since)),
				]);
			return { byStatus, deliveries, failures, pendingDigest, queued, matches };
		}),
});
