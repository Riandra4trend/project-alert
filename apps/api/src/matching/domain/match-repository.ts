import type {
	TCompensationPeriod,
	TDataQuality,
	TEligibilityScope,
	TEmploymentType,
	TMatchFeedback,
	TMatchFeedbackInput,
	TMatchListInput,
	TMatchReason,
	TOpportunityStatus,
	TOpportunityType,
	TPricingModel,
	TRemoteType,
	TSeniority,
} from "@app/schemas";
import { Context, type Effect } from "effect";
import type { EDatabase } from "#/shared/errors.ts";
import type { TRowPage } from "#/shared/pagination.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TMatchInsert = {
	userId: string;
	opportunityId: string;
	score: number;
	reasons: readonly TMatchReason[];
	missingSkills: readonly string[];
	scoringVersion: number;
};

export type TMatchCreated = {
	id: string;
	userId: string;
	opportunityId: string;
	score: number;
};

export type TMatchedOpportunityRow = {
	id: string;
	type: TOpportunityType;
	title: string;
	organizationName: string | null;
	sourceId: string;
	sourceName: string;
	canonicalUrl: string;
	applyUrl: string | null;
	publishedAt: Date | null;
	firstSeenAt: Date;
	lastSeenAt: Date;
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
	descriptionText: string;
	saved: boolean;
};

export type TMatchListRow = {
	id: string;
	score: number;
	reasons: TMatchReason[];
	missingSkills: string[];
	feedback: TMatchFeedback | null;
	createdAt: Date;
	opportunity: TMatchedOpportunityRow;
};

export type TMatchCounts = {
	total: number;
	last7Days: number;
	jobs: number;
	projects: number;
};

export type TMatchFeedbackRow = {
	id: string;
	feedback: TMatchFeedback | null;
};

export type TMatchRepo = {
	insertMany: (
		rows: readonly TMatchInsert[],
	) => Effect.Effect<readonly TMatchCreated[], EDatabase>;
	markMatched: (
		opportunityIds: readonly string[],
	) => Effect.Effect<void, EDatabase>;
	list: (
		input: TMatchListInput,
		userId: string,
	) => Effect.Effect<TRowPage<TMatchListRow>, EDatabase>;
	counts: (
		userId: string,
		since: Date,
	) => Effect.Effect<TMatchCounts, EDatabase>;
	feedbackSet: (
		input: TMatchFeedbackInput,
		userId: string,
		at: Date,
	) => Effect.Effect<TMatchFeedbackRow | null, EDatabase>;
};

export type TMatchRepoId = TServiceId<typeof REPO_TAG.MATCH>;

export const MatchRepo = Context.Service<TMatchRepoId, TMatchRepo>(
	REPO_TAG.MATCH,
);
