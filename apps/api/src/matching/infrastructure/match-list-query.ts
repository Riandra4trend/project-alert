import type { TMatchListInput } from "@app/schemas";
import { and, count, desc, eq, gte, isNull, type SQL, sql } from "drizzle-orm";
import type { TMatchListRow } from "#/matching/domain/match-repository.ts";
import type { TDb } from "#/platform/db/client.ts";
import { opportunityMatch } from "#/platform/db/tables/notification.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import {
	opportunityJob,
	opportunityProject,
} from "#/platform/db/tables/opportunity-detail.ts";
import { savedOpportunity } from "#/platform/db/tables/saved.ts";
import { source } from "#/platform/db/tables/source.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { offsetFor, type TRowPage } from "#/shared/pagination.ts";

const MATCHED_OPPORTUNITY_COLUMNS = {
	id: opportunity.id,
	type: opportunity.type,
	title: opportunity.title,
	organizationName: opportunity.organizationName,
	sourceId: opportunity.sourceId,
	sourceName: source.name,
	canonicalUrl: opportunity.canonicalUrl,
	applyUrl: opportunity.applyUrl,
	publishedAt: opportunity.publishedAt,
	firstSeenAt: opportunity.firstSeenAt,
	lastSeenAt: opportunity.lastSeenAt,
	remoteType: opportunity.remoteType,
	locationText: opportunity.locationText,
	eligibilityScope: opportunity.eligibilityScope,
	eligibleCountries: opportunity.eligibleCountries,
	eligibleRegions: opportunity.eligibleRegions,
	eligibilityText: opportunity.eligibilityText,
	skills: opportunity.skills,
	category: opportunity.category,
	seniority: opportunity.seniority,
	compensationMin: opportunity.compensationMin,
	compensationMax: opportunity.compensationMax,
	compensationCurrency: opportunity.compensationCurrency,
	compensationPeriod: opportunity.compensationPeriod,
	compensationText: opportunity.compensationText,
	employmentType: opportunityJob.employmentType,
	pricingModel: opportunityProject.pricingModel,
	status: opportunity.status,
	qualityStatus: opportunity.qualityStatus,
	descriptionText: opportunity.descriptionText,
	saved: sql<boolean>`${savedOpportunity.userId} is not null`,
};

const MATCH_LIST_COLUMNS = {
	id: opportunityMatch.id,
	score: opportunityMatch.score,
	reasons: opportunityMatch.reasons,
	missingSkills: opportunityMatch.missingSkills,
	feedback: opportunityMatch.feedback,
	createdAt: opportunityMatch.createdAt,
	opportunity: MATCHED_OPPORTUNITY_COLUMNS,
};

export const OPPORTUNITY_JOIN: SQL = eq(
	opportunity.id,
	opportunityMatch.opportunityId,
);

export const ownVisibleMatchesWhere = (userId: string): SQL | undefined =>
	and(
		eq(opportunityMatch.userId, userId),
		isNull(opportunity.hiddenAt),
		isNull(opportunity.duplicateOfId),
	);

const listWhere = (input: TMatchListInput, userId: string): SQL | undefined =>
	and(
		ownVisibleMatchesWhere(userId),
		input.type === undefined ? undefined : eq(opportunity.type, input.type),
		input.minScore === undefined
			? undefined
			: gte(opportunityMatch.score, input.minScore),
	);

export const matchListQuery = async (
	db: TDb,
	input: TMatchListInput,
	userId: string,
): Promise<TRowPage<TMatchListRow>> => {
	const where = listWhere(input, userId);
	const [items, [{ value: total }]] = await Promise.all([
		dbActive(db)
			.select(MATCH_LIST_COLUMNS)
			.from(opportunityMatch)
			.innerJoin(opportunity, OPPORTUNITY_JOIN)
			.innerJoin(source, eq(source.id, opportunity.sourceId))
			.leftJoin(
				opportunityJob,
				eq(opportunityJob.opportunityId, opportunity.id),
			)
			.leftJoin(
				opportunityProject,
				eq(opportunityProject.opportunityId, opportunity.id),
			)
			.leftJoin(
				savedOpportunity,
				and(
					eq(savedOpportunity.opportunityId, opportunity.id),
					eq(savedOpportunity.userId, userId),
				),
			)
			.where(where)
			.orderBy(desc(opportunityMatch.createdAt), desc(opportunityMatch.id))
			.limit(input.pageSize)
			.offset(offsetFor(input)),
		dbActive(db)
			.select({ value: count() })
			.from(opportunityMatch)
			.innerJoin(opportunity, OPPORTUNITY_JOIN)
			.where(where),
	]);
	return { items, total };
};
