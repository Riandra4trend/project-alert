import { OPPORTUNITY_STATUS, OPPORTUNITY_TYPE } from "@app/schemas";
import { and, eq, inArray, lt, or, type SQL } from "drizzle-orm";
import {
	EXPIRABLE_STATUSES,
	OPPORTUNITY_TTL_DAYS,
} from "#/opportunity/domain/opportunity-expiry.ts";
import { daysBefore } from "#/opportunity/domain/opportunity-time.ts";
import type { TDb } from "#/platform/db/client.ts";
import { opportunityProject } from "#/platform/db/tables/opportunity-detail.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";

export const opportunityExpireWhere = (
	now: Date,
	proposalPassed: SQL,
): SQL | undefined =>
	and(
		inArray(opportunity.status, [...EXPIRABLE_STATUSES]),
		or(
			lt(opportunity.applicationDeadline, now),
			proposalPassed,
			and(
				eq(opportunity.type, OPPORTUNITY_TYPE.JOB),
				lt(
					opportunity.lastSeenAt,
					daysBefore(now, OPPORTUNITY_TTL_DAYS[OPPORTUNITY_TYPE.JOB]),
				),
			),
			and(
				eq(opportunity.type, OPPORTUNITY_TYPE.FREELANCE_PROJECT),
				lt(
					opportunity.lastSeenAt,
					daysBefore(
						now,
						OPPORTUNITY_TTL_DAYS[OPPORTUNITY_TYPE.FREELANCE_PROJECT],
					),
				),
			),
		),
	);

export const expireQuery = async (db: TDb, now: Date): Promise<number> => {
	const passedProposals = db
		.select({ id: opportunityProject.opportunityId })
		.from(opportunityProject)
		.where(lt(opportunityProject.proposalDeadline, now));
	const rows = await db
		.update(opportunity)
		.set({
			status: OPPORTUNITY_STATUS.EXPIRED,
			statusChangedAt: now,
			updatedAt: now,
		})
		.where(
			opportunityExpireWhere(now, inArray(opportunity.id, passedProposals)),
		)
		.returning({ id: opportunity.id });
	return rows.length;
};
