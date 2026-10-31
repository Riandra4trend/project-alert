import { MATCH_REASON_KIND, type TMatchReason } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";
import type {
	TMatchOpportunity,
	TMatchProfile,
} from "#/matching/domain/match-subject.ts";
import { MATCH_WEIGHTS } from "#/matching/domain/match-weights.ts";

const NO_POINTS = 0;
const SPACE = " ";

type TPayCheck = {
	minimum: number | null;
	currency: string | null;
	offered: number | null | undefined;
};

const paysEnough = (
	check: TPayCheck,
	offeredCurrency: string | null,
): boolean =>
	check.minimum !== null &&
	check.currency !== null &&
	check.offered !== null &&
	check.offered !== undefined &&
	check.currency === offeredCurrency &&
	check.offered >= check.minimum;

export const compensationPointsOf = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
): TMatchReason => {
	const requirements = profile.requirements;
	const checks: readonly TPayCheck[] = [
		{
			minimum: requirements.minAnnualSalary,
			currency: requirements.salaryCurrency,
			offered: opportunity.job?.salaryAnnualMax,
		},
		{
			minimum: requirements.minProjectBudget,
			currency: requirements.budgetCurrency,
			offered: opportunity.project?.budgetMax,
		},
		{
			minimum: requirements.minHourlyRate,
			currency: requirements.budgetCurrency,
			offered: opportunity.project?.hourlyRateMax,
		},
	];
	const met = A.find(checks, (check): boolean =>
		paysEnough(check, opportunity.compensationCurrency),
	);
	return match(met)
		.with(
			P.nullish,
			(): TMatchReason => ({
				kind: MATCH_REASON_KIND.COMPENSATION,
				values: [],
				points: NO_POINTS,
			}),
		)
		.otherwise(
			(found): TMatchReason => ({
				kind: MATCH_REASON_KIND.COMPENSATION,
				values: [
					`${found.currency}${SPACE}${Math.round(found.offered ?? NO_POINTS)}`,
				],
				points: MATCH_WEIGHTS.COMPENSATION,
			}),
		);
};
