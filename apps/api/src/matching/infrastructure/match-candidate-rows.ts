import { and, eq, isNull, type SQL } from "drizzle-orm";
import type { TMatchProfile } from "#/matching/domain/match-subject.ts";
import type { careerProfile } from "#/platform/db/tables/career-profile.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import {
	opportunityJob,
	opportunityProject,
} from "#/platform/db/tables/opportunity-detail.ts";
import { OPPORTUNITY_STATUS } from "@app/schemas";

export type TProfileRow = typeof careerProfile.$inferSelect;

type TProfileFacts = TMatchProfile["requirements"] &
	TMatchProfile["preferences"];

export const MATCH_OPPORTUNITY_COLUMNS = {
	id: opportunity.id,
	type: opportunity.type,
	title: opportunity.title,
	organizationName: opportunity.organizationName,
	descriptionText: opportunity.descriptionText,
	skills: opportunity.skills,
	category: opportunity.category,
	seniority: opportunity.seniority,
	remoteType: opportunity.remoteType,
	countries: opportunity.countries,
	eligibilityScope: opportunity.eligibilityScope,
	eligibleCountries: opportunity.eligibleCountries,
	eligibleRegions: opportunity.eligibleRegions,
	compensationCurrency: opportunity.compensationCurrency,
	publishedAt: opportunity.publishedAt,
	job: {
		employmentType: opportunityJob.employmentType,
		salaryAnnualMin: opportunityJob.salaryAnnualMin,
		salaryAnnualMax: opportunityJob.salaryAnnualMax,
	},
	project: {
		pricingModel: opportunityProject.pricingModel,
		budgetMin: opportunityProject.budgetMin,
		budgetMax: opportunityProject.budgetMax,
		hourlyRateMin: opportunityProject.hourlyRateMin,
		hourlyRateMax: opportunityProject.hourlyRateMax,
	},
};

export const JOB_JOIN: SQL = eq(opportunityJob.opportunityId, opportunity.id);

export const PROJECT_JOIN: SQL = eq(
	opportunityProject.opportunityId,
	opportunity.id,
);

export const MATCHABLE_WHERE: SQL | undefined = and(
	isNull(opportunity.duplicateOfId),
	isNull(opportunity.hiddenAt),
	eq(opportunity.status, OPPORTUNITY_STATUS.ACTIVE),
);

export const toMatchProfile = (row: TProfileRow): TMatchProfile => ({
	userId: row.userId,
	headline: row.headline,
	summary: row.summary,
	skills: row.skills as TMatchProfile["skills"],
	seniority: row.seniority,
	yearsExperience: row.yearsExperience,
	opportunityTypes: row.opportunityTypes,
	matchThreshold: row.matchThreshold,
	requirements: {
		eligibleCountries:
			row.eligibleCountries as TProfileFacts["eligibleCountries"],
		remoteOnly: row.remoteOnly,
		employmentTypes: row.employmentTypes,
		pricingModels: row.pricingModels,
		minAnnualSalary: row.minAnnualSalary,
		salaryCurrency: row.salaryCurrency as TProfileFacts["salaryCurrency"],
		minProjectBudget: row.minProjectBudget,
		minHourlyRate: row.minHourlyRate,
		budgetCurrency: row.budgetCurrency as TProfileFacts["budgetCurrency"],
		excludedKeywords: row.excludedKeywords,
	},
	preferences: {
		preferredCountries:
			row.preferredCountries as TProfileFacts["preferredCountries"],
		preferredRegions: row.preferredRegions as TProfileFacts["preferredRegions"],
		remotePreference: row.remotePreference,
		categories: row.categories as TProfileFacts["categories"],
		industries: row.industries as TProfileFacts["industries"],
		keywords: row.keywords,
	},
});
