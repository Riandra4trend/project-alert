import type {
	TCompensationPeriod,
	TDataQuality,
	TEligibilityScope,
	TEmploymentType,
	TMatchStatus,
	TOpportunityFacetsInput,
	TOpportunityListInput,
	TOpportunityMatchInfo,
	TOpportunityStatus,
	TOpportunityType,
	TPricingModel,
	TQualityIssue,
	TRemoteType,
	TSeniority,
} from "@app/schemas";
import { Context, type Effect } from "effect";
import type {
	TJobDraft,
	TProjectDraft,
} from "#/opportunity/domain/opportunity-draft.ts";
import type { EDatabase } from "#/shared/errors.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TOpportunityRow = {
	id: string;
	type: TOpportunityType;
	title: string;
	organizationName: string | null;
	sourceId: string;
	sourceName: string;
	sourceOpportunityId: string;
	canonicalUrl: string;
	applyUrl: string | null;
	publishedAt: Date | null;
	firstSeenAt: Date;
	lastSeenAt: Date;
	lastVerifiedAt: Date;
	remoteType: TRemoteType;
	locationText: string | null;
	eligibilityScope: TEligibilityScope;
	eligibleCountries: string[];
	eligibleRegions: string[];
	eligibilityText: string | null;
	skills: string[];
	category: string | null;
	seniority: TSeniority;
	compensationMin: number | null;
	compensationMax: number | null;
	compensationCurrency: string | null;
	compensationPeriod: TCompensationPeriod;
	compensationText: string | null;
	employmentType: TEmploymentType | null;
	pricingModel: TPricingModel | null;
	status: TOpportunityStatus;
	qualityStatus: TDataQuality;
	qualityIssues: TQualityIssue[];
	hiddenAt: Date | null;
	duplicateOfId: string | null;
	matchStatus: TMatchStatus;
	snippetSource: string;
	saved: boolean;
};

export type TOpportunityDetailRow = TOpportunityRow & {
	descriptionText: string;
	applicationDeadline: Date | null;
	industry: string | null;
	tags: string[];
	attribution: string | null;
	job: TJobDraft | null;
	project: TProjectDraft | null;
};

export type TListingScope = {
	viewerId: string | null;
	cutoff: Date | null;
	now: Date;
};

export type TListingPage = {
	items: readonly TOpportunityRow[];
	total: number;
	hiddenCount: number;
};

export type TFacetBucket = {
	key: string;
	label: string | null;
	count: number;
};

export type TFacetRows = {
	sources: readonly TFacetBucket[];
	categories: readonly TFacetBucket[];
	countries: readonly TFacetBucket[];
	skills: readonly TFacetBucket[];
	employmentTypes: readonly TFacetBucket[];
	pricingModels: readonly TFacetBucket[];
	currencies: readonly TFacetBucket[];
	remoteTypes: readonly TFacetBucket[];
	total: number;
};

export type TProvenanceRow = {
	opportunityId: string;
	sourceId: string;
	sourceName: string;
	url: string;
	firstSeenAt: Date;
};

export type TOpportunityRepo = {
	list: (
		input: TOpportunityListInput,
		scope: TListingScope,
	) => Effect.Effect<TListingPage, EDatabase>;
	facets: (
		input: TOpportunityFacetsInput,
		scope: TListingScope,
	) => Effect.Effect<TFacetRows, EDatabase>;
	findDetail: (
		id: string,
		viewerId: string | null,
	) => Effect.Effect<TOpportunityDetailRow | null, EDatabase>;
	provenance: (
		canonicalId: string,
	) => Effect.Effect<readonly TProvenanceRow[], EDatabase>;
	matchFor: (
		userId: string,
		opportunityId: string,
	) => Effect.Effect<TOpportunityMatchInfo | null, EDatabase>;
	expire: (now: Date) => Effect.Effect<number, EDatabase>;
};

export type TOpportunityRepoId = TServiceId<typeof REPO_TAG.OPPORTUNITY>;

export const OpportunityRepo = Context.Service<
	TOpportunityRepoId,
	TOpportunityRepo
>(REPO_TAG.OPPORTUNITY);
