import type { TOpportunityMatchInfo } from "@app/schemas";
import { and, eq, isNull, or } from "drizzle-orm";
import type { TProvenanceRow } from "#/opportunity/domain/opportunity.ts";
import type { TDb } from "#/platform/db/client.ts";
import { opportunityMatch } from "#/platform/db/tables/notification.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { source } from "#/platform/db/tables/source.ts";

export const provenanceQuery = (
	db: TDb,
	canonicalId: string,
): Promise<TProvenanceRow[]> =>
	db
		.select({
			opportunityId: opportunity.id,
			sourceId: opportunity.sourceId,
			sourceName: source.name,
			url: opportunity.canonicalUrl,
			firstSeenAt: opportunity.firstSeenAt,
		})
		.from(opportunity)
		.innerJoin(source, eq(source.id, opportunity.sourceId))
		.where(
			and(
				or(
					eq(opportunity.id, canonicalId),
					eq(opportunity.duplicateOfId, canonicalId),
				),
				isNull(opportunity.hiddenAt),
			),
		)
		.orderBy(opportunity.firstSeenAt);

export const matchQuery = async (
	db: TDb,
	userId: string,
	opportunityId: string,
): Promise<TOpportunityMatchInfo | null> => {
	const [row] = await db
		.select({
			score: opportunityMatch.score,
			reasons: opportunityMatch.reasons,
			missingSkills: opportunityMatch.missingSkills,
		})
		.from(opportunityMatch)
		.where(
			and(
				eq(opportunityMatch.userId, userId),
				eq(opportunityMatch.opportunityId, opportunityId),
			),
		)
		.limit(1);
	return row ?? null;
};
