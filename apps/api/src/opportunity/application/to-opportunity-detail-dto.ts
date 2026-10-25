import {
	QUALITY_ISSUE,
	type TOpportunityDetail,
	type TOpportunityMatchInfo,
	type TOpportunityProvenance,
	type TProjectDetail,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import type { TProjectDraft } from "#/opportunity/domain/opportunity-draft.ts";
import type {
	TOpportunityDetailRow,
	TProvenanceRow,
} from "#/opportunity/domain/opportunity.ts";
import {
	isoOrNull,
	toOpportunitySummary,
} from "#/opportunity/application/to-opportunity-dto.ts";

const toProjectDetail = (
	project: TProjectDraft | null,
): TProjectDetail | null =>
	project === null
		? null
		: {
				pricingModel: project.pricingModel,
				budgetMin: project.budgetMin,
				budgetMax: project.budgetMax,
				hourlyRateMin: project.hourlyRateMin,
				hourlyRateMax: project.hourlyRateMax,
				estimatedDuration: project.estimatedDuration,
				workload: project.workload,
				deliverables: project.deliverables,
				clientCountry: project.clientCountry,
				clientRating: project.clientRating,
				clientVerified: project.clientVerified,
				proposalDeadline: isoOrNull(project.proposalDeadline),
				engagementType: project.engagementType,
				bidCount: project.bidCount,
			};

const toProvenance = (row: TProvenanceRow): TOpportunityProvenance => ({
	opportunityId: row.opportunityId,
	sourceId: row.sourceId,
	sourceName: row.sourceName,
	url: row.url,
	firstSeenAt: row.firstSeenAt.toISOString(),
});

export const toOpportunityDetail = (
	row: TOpportunityDetailRow,
	provenance: readonly TProvenanceRow[],
	matchInfo: TOpportunityMatchInfo | null,
	now: Date,
): TOpportunityDetail => ({
	...toOpportunitySummary(row, now),
	description: row.descriptionText,
	descriptionTruncated: A.includes(
		row.qualityIssues,
		QUALITY_ISSUE.DESCRIPTION_TRUNCATED,
	),
	lastVerifiedAt: row.lastVerifiedAt.toISOString(),
	applicationDeadline: isoOrNull(row.applicationDeadline),
	qualityIssues: row.qualityIssues,
	industry: row.industry,
	tags: row.tags,
	attribution: row.attribution,
	job:
		row.job === null
			? null
			: {
					employmentType: row.job.employmentType,
					salaryAnnualMin: row.job.salaryAnnualMin,
					salaryAnnualMax: row.job.salaryAnnualMax,
					visaSponsorship: row.job.visaSponsorship,
					qualifications: row.job.qualifications,
					workAuthorization: row.job.workAuthorization,
				},
	project: toProjectDetail(row.project),
	provenance: [...A.map(provenance, toProvenance)],
	match: matchInfo,
});
