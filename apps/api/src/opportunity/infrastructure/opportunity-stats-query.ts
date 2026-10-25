import {
	DATA_QUALITY,
	MATCH_STATUS,
	OPPORTUNITY_STATUS,
	OPPORTUNITY_TYPE,
	type TOpportunityStats,
} from "@app/schemas";
import { asc, count, eq, gte, isNotNull, type SQL, sql } from "drizzle-orm";
import { hoursBefore } from "#/opportunity/domain/opportunity-time.ts";
import type { TDb } from "#/platform/db/client.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { source } from "#/platform/db/tables/source.ts";

const NEW_WINDOW_HOURS = 24;
const INT_ZERO = 0;

const countWhere = (where: SQL): SQL<number> =>
	sql<number>`(count(*) filter (where ${where}))::int`;

export const statsQuery = async (
	db: TDb,
	now: Date,
): Promise<TOpportunityStats> => {
	const [[totals], bySource] = await Promise.all([
		db
			.select({
				total: sql<number>`count(*)::int`,
				active: countWhere(eq(opportunity.status, OPPORTUNITY_STATUS.ACTIVE)),
				jobs: countWhere(eq(opportunity.type, OPPORTUNITY_TYPE.JOB)),
				projects: countWhere(
					eq(opportunity.type, OPPORTUNITY_TYPE.FREELANCE_PROJECT),
				),
				newLast24h: countWhere(
					gte(opportunity.firstSeenAt, hoursBefore(now, NEW_WINDOW_HOURS)),
				),
				duplicates: countWhere(isNotNull(opportunity.duplicateOfId)),
				suspect: countWhere(
					eq(opportunity.qualityStatus, DATA_QUALITY.SUSPECT),
				),
				hidden: countWhere(isNotNull(opportunity.hiddenAt)),
				pendingMatch: countWhere(
					eq(opportunity.matchStatus, MATCH_STATUS.PENDING),
				),
			})
			.from(opportunity),
		db
			.select({
				sourceId: source.id,
				sourceName: source.name,
				count: count(opportunity.id),
			})
			.from(source)
			.leftJoin(opportunity, eq(opportunity.sourceId, source.id))
			.groupBy(source.id, source.name)
			.orderBy(asc(source.name)),
	]);
	return {
		total: totals?.total ?? INT_ZERO,
		active: totals?.active ?? INT_ZERO,
		jobs: totals?.jobs ?? INT_ZERO,
		projects: totals?.projects ?? INT_ZERO,
		newLast24h: totals?.newLast24h ?? INT_ZERO,
		duplicates: totals?.duplicates ?? INT_ZERO,
		suspect: totals?.suspect ?? INT_ZERO,
		hidden: totals?.hidden ?? INT_ZERO,
		pendingMatch: totals?.pendingMatch ?? INT_ZERO,
		bySource,
	};
};
