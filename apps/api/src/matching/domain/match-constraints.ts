import {
	EMPLOYMENT_TYPE,
	ELIGIBILITY_SCOPE,
	PRICING_MODEL,
	REMOTE_TYPE,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import {
	countriesOf,
	coversWorldwide,
} from "#/matching/domain/match-places.ts";
import {
	MATCH_REJECTION,
	type TMatchOpportunity,
	type TMatchProfile,
	type TMatchRejection,
} from "#/matching/domain/match-subject.ts";
import { containsWord, textJoined } from "#/matching/domain/match-text.ts";

type TConstraint = {
	rejection: TMatchRejection;
	violates: (profile: TMatchProfile, opportunity: TMatchOpportunity) => boolean;
};

const belowMinimum = (
	minimum: number | null,
	wantedCurrency: string | null,
	offered: number | null | undefined,
	offeredCurrency: string | null,
): boolean =>
	minimum !== null &&
	wantedCurrency !== null &&
	offered !== null &&
	offered !== undefined &&
	offeredCurrency === wantedCurrency &&
	offered < minimum;

const eligibilityViolated = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
): boolean => {
	const allowed = countriesOf(
		opportunity.eligibleCountries,
		opportunity.eligibleRegions,
	);
	return (
		opportunity.eligibilityScope === ELIGIBILITY_SCOPE.RESTRICTED &&
		A.isNotEmpty(profile.requirements.eligibleCountries) &&
		!coversWorldwide(opportunity.eligibleRegions) &&
		A.isNotEmpty(allowed) &&
		A.isEmpty(A.intersection(allowed, profile.requirements.eligibleCountries))
	);
};

const CONSTRAINTS: readonly TConstraint[] = [
	{
		rejection: MATCH_REJECTION.OPPORTUNITY_TYPE,
		violates: (profile, opportunity): boolean =>
			!A.includes(profile.opportunityTypes, opportunity.type),
	},
	{
		rejection: MATCH_REJECTION.EXCLUDED_KEYWORD,
		violates: (profile, opportunity): boolean => {
			const haystack = textJoined([
				opportunity.title,
				opportunity.organizationName,
				opportunity.descriptionText,
			]);
			return A.some(profile.requirements.excludedKeywords, (keyword): boolean =>
				containsWord(haystack, keyword),
			);
		},
	},
	{
		rejection: MATCH_REJECTION.ELIGIBILITY,
		violates: eligibilityViolated,
	},
	{
		rejection: MATCH_REJECTION.REMOTE_ONLY,
		violates: (profile, opportunity): boolean =>
			profile.requirements.remoteOnly &&
			(opportunity.remoteType === REMOTE_TYPE.ONSITE ||
				opportunity.remoteType === REMOTE_TYPE.HYBRID),
	},
	{
		rejection: MATCH_REJECTION.EMPLOYMENT_TYPE,
		violates: (profile, opportunity): boolean =>
			opportunity.job !== null &&
			opportunity.job.employmentType !== EMPLOYMENT_TYPE.UNKNOWN &&
			A.isNotEmpty(profile.requirements.employmentTypes) &&
			!A.includes(
				profile.requirements.employmentTypes,
				opportunity.job.employmentType,
			),
	},
	{
		rejection: MATCH_REJECTION.PRICING_MODEL,
		violates: (profile, opportunity): boolean =>
			opportunity.project !== null &&
			opportunity.project.pricingModel !== PRICING_MODEL.UNKNOWN &&
			A.isNotEmpty(profile.requirements.pricingModels) &&
			!A.includes(
				profile.requirements.pricingModels,
				opportunity.project.pricingModel,
			),
	},
	{
		rejection: MATCH_REJECTION.SALARY,
		violates: (profile, opportunity): boolean =>
			belowMinimum(
				profile.requirements.minAnnualSalary,
				profile.requirements.salaryCurrency,
				opportunity.job?.salaryAnnualMax,
				opportunity.compensationCurrency,
			),
	},
	{
		rejection: MATCH_REJECTION.PROJECT_BUDGET,
		violates: (profile, opportunity): boolean =>
			belowMinimum(
				profile.requirements.minProjectBudget,
				profile.requirements.budgetCurrency,
				opportunity.project?.budgetMax,
				opportunity.compensationCurrency,
			),
	},
	{
		rejection: MATCH_REJECTION.HOURLY_RATE,
		violates: (profile, opportunity): boolean =>
			belowMinimum(
				profile.requirements.minHourlyRate,
				profile.requirements.budgetCurrency,
				opportunity.project?.hourlyRateMax,
				opportunity.compensationCurrency,
			),
	},
];

export const matchRejectionOf = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
): TMatchRejection | undefined =>
	A.find(CONSTRAINTS, (constraint): boolean =>
		constraint.violates(profile, opportunity),
	)?.rejection;
