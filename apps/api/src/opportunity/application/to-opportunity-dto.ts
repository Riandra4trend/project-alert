import type { TOpportunityAdmin, TOpportunitySummary } from "@app/schemas";
import { freshnessOf } from "#/opportunity/domain/opportunity-access.ts";
import type { TOpportunityRow } from "#/opportunity/domain/opportunity.ts";

export const SNIPPET_LENGTH = 280;

const WHITESPACE = /\s+/g;
const SPACE = " ";

export const isoOrNull = (value: Date | null): string | null =>
	value === null ? null : value.toISOString();

const snippetOf = (value: string): string =>
	value.replace(WHITESPACE, SPACE).trim().slice(0, SNIPPET_LENGTH);

export const toOpportunitySummary = (
	row: TOpportunityRow,
	now: Date,
): TOpportunitySummary => ({
	id: row.id,
	type: row.type,
	title: row.title,
	organizationName: row.organizationName,
	sourceId: row.sourceId,
	sourceName: row.sourceName,
	canonicalUrl: row.canonicalUrl,
	applyUrl: row.applyUrl,
	publishedAt: isoOrNull(row.publishedAt),
	firstSeenAt: row.firstSeenAt.toISOString(),
	lastSeenAt: row.lastSeenAt.toISOString(),
	freshness: freshnessOf(row.publishedAt, now),
	remoteType: row.remoteType,
	locationText: row.locationText,
	eligibility: {
		scope: row.eligibilityScope,
		countries: row.eligibleCountries,
		regions: row.eligibleRegions,
		text: row.eligibilityText,
	},
	skills: row.skills,
	category: row.category,
	seniority: row.seniority,
	compensation: {
		min: row.compensationMin,
		max: row.compensationMax,
		currency: row.compensationCurrency,
		period: row.compensationPeriod,
		text: row.compensationText,
	},
	employmentType: row.employmentType,
	pricingModel: row.pricingModel,
	status: row.status,
	quality: row.qualityStatus,
	snippet: snippetOf(row.snippetSource),
	saved: row.saved,
});

export const toOpportunityAdmin = (
	row: TOpportunityRow,
	now: Date,
): TOpportunityAdmin => ({
	...toOpportunitySummary(row, now),
	sourceOpportunityId: row.sourceOpportunityId,
	hidden: row.hiddenAt !== null,
	qualityIssues: row.qualityIssues,
	duplicateOfId: row.duplicateOfId,
	matchStatus: row.matchStatus,
	lastVerifiedAt: row.lastVerifiedAt.toISOString(),
});
