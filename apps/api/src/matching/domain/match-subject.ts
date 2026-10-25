import type {
	TCareerProfileFields,
	TEligibilityScope,
	TJobDetail,
	TMatchReason,
	TOpportunityType,
	TProjectDetail,
	TRemoteType,
	TSeniority,
} from "@app/schemas";

export type TMatchProfile = TCareerProfileFields & { userId: string };

export type TMatchJobFacts = Pick<
	TJobDetail,
	"employmentType" | "salaryAnnualMin" | "salaryAnnualMax"
>;

export type TMatchProjectFacts = Pick<
	TProjectDetail,
	"pricingModel" | "budgetMin" | "budgetMax" | "hourlyRateMin" | "hourlyRateMax"
>;

export type TMatchOpportunity = {
	id: string;
	type: TOpportunityType;
	title: string;
	organizationName: string | null;
	descriptionText: string;
	skills: readonly string[];
	category: string | null;
	seniority: TSeniority;
	remoteType: TRemoteType;
	countries: readonly string[];
	eligibilityScope: TEligibilityScope;
	eligibleCountries: readonly string[];
	eligibleRegions: readonly string[];
	compensationCurrency: string | null;
	publishedAt: Date | null;
	job: TMatchJobFacts | null;
	project: TMatchProjectFacts | null;
};

export const MATCH_REJECTION = {
	OPPORTUNITY_TYPE: "opportunity_type",
	EXCLUDED_KEYWORD: "excluded_keyword",
	ELIGIBILITY: "eligibility",
	REMOTE_ONLY: "remote_only",
	EMPLOYMENT_TYPE: "employment_type",
	PRICING_MODEL: "pricing_model",
	SALARY: "salary",
	PROJECT_BUDGET: "project_budget",
	HOURLY_RATE: "hourly_rate",
	BELOW_THRESHOLD: "below_threshold",
} as const;

export type TMatchRejection =
	(typeof MATCH_REJECTION)[keyof typeof MATCH_REJECTION];

export type TMatchScore = {
	eligible: boolean;
	rejection?: TMatchRejection;
	score: number;
	reasons: readonly TMatchReason[];
	missingSkills: readonly string[];
};
