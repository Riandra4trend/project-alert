import type {
	TCompensationPeriod,
	TDataQuality,
	TEligibilityScope,
	TEmploymentType,
	TOpportunityStatus,
	TOpportunityType,
	TPricingModel,
	TQualityIssue,
	TRemoteType,
	TSeniority,
	TVisaSponsorship,
} from "@app/schemas";

export type TCompensationDraft = {
	min: number | null;
	max: number | null;
	currency: string | null;
	period: TCompensationPeriod;
	text: string | null;
};

export type TJobDraft = {
	employmentType: TEmploymentType;
	salaryAnnualMin: number | null;
	salaryAnnualMax: number | null;
	visaSponsorship: TVisaSponsorship;
	qualifications: string | null;
	workAuthorization: string | null;
};

export type TProjectDraft = {
	pricingModel: TPricingModel;
	budgetMin: number | null;
	budgetMax: number | null;
	hourlyRateMin: number | null;
	hourlyRateMax: number | null;
	estimatedDuration: string | null;
	workload: string | null;
	deliverables: string | null;
	clientCountry: string | null;
	clientRating: number | null;
	clientVerified: boolean | null;
	proposalDeadline: Date | null;
	engagementType: string | null;
	bidCount: number | null;
};

export type TOpportunityDraft = {
	type: TOpportunityType;
	sourceId: string;
	sourceOpportunityId: string;
	canonicalUrl: string;
	applyUrl: string | null;
	title: string;
	descriptionRaw: string;
	descriptionText: string;
	organizationName: string | null;
	publishedAt: Date | null;
	locationText: string | null;
	countries: readonly string[];
	eligibilityScope: TEligibilityScope;
	eligibleCountries: readonly string[];
	eligibleRegions: readonly string[];
	eligibilityText: string | null;
	remoteType: TRemoteType;
	skills: readonly string[];
	tags: readonly string[];
	category: string | null;
	industry: string | null;
	seniority: TSeniority;
	compensation: TCompensationDraft;
	applicationDeadline: Date | null;
	status: TOpportunityStatus;
	qualityStatus: TDataQuality;
	qualityIssues: readonly TQualityIssue[];
	sourceMetadata: Readonly<Record<string, unknown>>;
	job: TJobDraft | null;
	project: TProjectDraft | null;
};
