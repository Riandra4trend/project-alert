import {
	FRESHNESS,
	type TFreshness,
	type TMatch,
	type TOpportunitySummary,
} from "@app/schemas";
import { match, P } from "ts-pattern";
import type {
	TMatchedOpportunityRow,
	TMatchListRow,
} from "#/matching/domain/match-repository.ts";
import { MATCH_TUNING } from "#/matching/domain/match-weights.ts";

const SNIPPET_LENGTH = 280;
const WHITESPACE = /\s+/g;
const SPACE = " ";

const freshnessOf = (publishedAt: Date | null, now: Date): TFreshness =>
	match(publishedAt)
		.with(null, (): TFreshness => FRESHNESS.UNKNOWN)
		.otherwise((published): TFreshness => {
			const ageMs = now.getTime() - published.getTime();
			return match(ageMs)
				.with(
					P.number.lt(MATCH_TUNING.NEW_WINDOW_MS),
					(): TFreshness => FRESHNESS.NEW,
				)
				.with(
					P.number.lt(MATCH_TUNING.FRESHNESS_WINDOW_MS),
					(): TFreshness => FRESHNESS.RECENT,
				)
				.otherwise((): TFreshness => FRESHNESS.OLDER);
		});

const toOpportunitySummary = (
	row: TMatchedOpportunityRow,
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
	publishedAt: row.publishedAt?.toISOString() ?? null,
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
	snippet: row.descriptionText
		.replace(WHITESPACE, SPACE)
		.trim()
		.slice(0, SNIPPET_LENGTH),
	saved: row.saved,
});

export const toMatchDto = (
	row: TMatchListRow,
	now: Date,
	explained: boolean,
): TMatch => ({
	id: row.id,
	opportunity: toOpportunitySummary(row.opportunity, now),
	score: row.score,
	reasons: explained ? row.reasons : [],
	missingSkills: explained ? row.missingSkills : [],
	feedback: row.feedback,
	createdAt: row.createdAt.toISOString(),
});
