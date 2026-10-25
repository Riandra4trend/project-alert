import { type SQL, sql } from "drizzle-orm";
import {
	opportunityJob,
	opportunityProject,
} from "#/platform/db/tables/opportunity-detail.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { savedOpportunity } from "#/platform/db/tables/saved.ts";
import { source } from "#/platform/db/tables/source.ts";

export const SNIPPET_SOURCE_LENGTH = 600;

export const opportunityRowColumns = {
	id: opportunity.id,
	type: opportunity.type,
	title: opportunity.title,
	organizationName: opportunity.organizationName,
	sourceId: opportunity.sourceId,
	sourceName: source.name,
	sourceOpportunityId: opportunity.sourceOpportunityId,
	canonicalUrl: opportunity.canonicalUrl,
	applyUrl: opportunity.applyUrl,
	publishedAt: opportunity.publishedAt,
	firstSeenAt: opportunity.firstSeenAt,
	lastSeenAt: opportunity.lastSeenAt,
	lastVerifiedAt: opportunity.lastVerifiedAt,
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
	qualityIssues: opportunity.qualityIssues,
	hiddenAt: opportunity.hiddenAt,
	duplicateOfId: opportunity.duplicateOfId,
	matchStatus: opportunity.matchStatus,
	snippetSource: sql<string>`left(${opportunity.descriptionText}, ${SNIPPET_SOURCE_LENGTH})`,
};

export const savedFlagOf = (viewerId: string | null): SQL<boolean> =>
	viewerId === null
		? sql<boolean>`false`
		: sql<boolean>`exists (select 1 from ${savedOpportunity} where ${savedOpportunity.userId} = ${viewerId} and ${savedOpportunity.opportunityId} = ${opportunity.id})`;
