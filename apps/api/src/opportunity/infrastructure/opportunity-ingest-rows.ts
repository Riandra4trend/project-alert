import { MATCH_STATUS } from "@app/schemas";
import type {
	TJobDraft,
	TProjectDraft,
} from "#/opportunity/domain/opportunity-draft.ts";
import type {
	TFingerprintedDraft,
	TIngestCreate,
	TIngestUpdate,
} from "#/opportunity/domain/opportunity-ingest-plan.ts";
import type {
	opportunityJob,
	opportunityProject,
} from "#/platform/db/tables/opportunity-detail.ts";
import type { opportunity } from "#/platform/db/tables/opportunity.ts";

export type TOpportunityInsert = typeof opportunity.$inferInsert;
export type TJobInsert = typeof opportunityJob.$inferInsert;
export type TProjectInsert = typeof opportunityProject.$inferInsert;

export const opportunityFieldsOf = (
	item: TFingerprintedDraft,
	seenAt: Date,
): Omit<TOpportunityInsert, "sourceId" | "sourceOpportunityId"> => {
	const { draft, fingerprint } = item;
	return {
		type: draft.type,
		canonicalUrl: draft.canonicalUrl,
		applyUrl: draft.applyUrl,
		title: draft.title,
		titleNormalized: fingerprint.titleNormalized,
		descriptionRaw: draft.descriptionRaw,
		descriptionText: draft.descriptionText,
		organizationName: draft.organizationName,
		organizationNormalized: fingerprint.organizationNormalized,
		publishedAt: draft.publishedAt,
		lastSeenAt: seenAt,
		lastVerifiedAt: seenAt,
		locationText: draft.locationText,
		countries: [...draft.countries],
		eligibilityScope: draft.eligibilityScope,
		eligibleCountries: [...draft.eligibleCountries],
		eligibleRegions: [...draft.eligibleRegions],
		eligibilityText: draft.eligibilityText,
		remoteType: draft.remoteType,
		skills: [...draft.skills],
		tags: [...draft.tags],
		category: draft.category,
		industry: draft.industry,
		seniority: draft.seniority,
		compensationMin: draft.compensation.min,
		compensationMax: draft.compensation.max,
		compensationCurrency: draft.compensation.currency,
		compensationPeriod: draft.compensation.period,
		compensationText: draft.compensation.text,
		applicationDeadline: draft.applicationDeadline,
		status: draft.status,
		qualityStatus: draft.qualityStatus,
		qualityIssues: [...draft.qualityIssues],
		contentHash: fingerprint.contentHash,
		dedupeKey: fingerprint.dedupeKey,
		sourceMetadata: { ...draft.sourceMetadata },
		updatedAt: seenAt,
	};
};

export const opportunityInsertOf = (
	step: TIngestCreate,
	seenAt: Date,
): TOpportunityInsert => ({
	...opportunityFieldsOf(step.item, seenAt),
	id: step.id,
	sourceId: step.item.draft.sourceId,
	sourceOpportunityId: step.item.draft.sourceOpportunityId,
	firstSeenAt: seenAt,
	statusChangedAt: seenAt,
	duplicateOfId: step.duplicateOfId,
	matchStatus: step.matchable ? MATCH_STATUS.PENDING : MATCH_STATUS.SKIPPED,
	createdAt: seenAt,
});

export const opportunityChangesOf = (
	step: TIngestUpdate,
	seenAt: Date,
): Partial<TOpportunityInsert> => {
	const fields = opportunityFieldsOf(step.item, seenAt);
	return step.statusChanged ? { ...fields, statusChangedAt: seenAt } : fields;
};

export const jobInsertOf = (
	opportunityId: string,
	job: TJobDraft,
): TJobInsert => ({ ...job, opportunityId });

export const projectInsertOf = (
	opportunityId: string,
	project: TProjectDraft,
): TProjectInsert => ({ ...project, opportunityId });
