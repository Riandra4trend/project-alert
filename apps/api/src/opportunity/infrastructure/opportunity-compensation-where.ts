import {
	COMPENSATION_PERIOD,
	type TCompensationPeriod,
	type TOpportunityFilters,
} from "@app/schemas";
import { and, eq, gte, isNotNull, or, type SQL, sql } from "drizzle-orm";
import { match, P } from "ts-pattern";
import { opportunityJob } from "#/platform/db/tables/opportunity-detail.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";

export const compensationAmount = sql<
	number | null
>`coalesce(${opportunity.compensationMax}, ${opportunity.compensationMin})`;

const annualSalary = sql<
	number | null
>`coalesce(${opportunityJob.salaryAnnualMax}, ${opportunityJob.salaryAnnualMin})`;

const periodWhere = (
	period: TCompensationPeriod | undefined,
): SQL | undefined =>
	match(period)
		.with(undefined, (): undefined => undefined)
		.with(COMPENSATION_PERIOD.YEAR, (): SQL | undefined =>
			or(
				eq(opportunity.compensationPeriod, COMPENSATION_PERIOD.YEAR),
				isNotNull(annualSalary),
			),
		)
		.otherwise((value): SQL => eq(opportunity.compensationPeriod, value));

const amountWhere = (
	minimum: number,
	period: TCompensationPeriod | undefined,
): SQL | undefined =>
	match(period)
		.with(undefined, (): SQL => gte(compensationAmount, minimum))
		.with(COMPENSATION_PERIOD.YEAR, (): SQL | undefined =>
			or(
				gte(annualSalary, minimum),
				and(
					eq(opportunity.compensationPeriod, COMPENSATION_PERIOD.YEAR),
					gte(compensationAmount, minimum),
				),
			),
		)
		.otherwise((value): SQL | undefined =>
			and(
				eq(opportunity.compensationPeriod, value),
				gte(compensationAmount, minimum),
			),
		);

export const compensationWhere = (
	filters: TOpportunityFilters,
): SQL | undefined =>
	match({ minimum: filters.minCompensation, currency: filters.currency })
		.with({ minimum: P.number, currency: P.string }, (found): SQL | undefined =>
			and(
				eq(opportunity.compensationCurrency, found.currency),
				amountWhere(found.minimum, filters.compensationPeriod),
			),
		)
		.otherwise((): SQL | undefined =>
			and(
				match(filters.currency)
					.with(undefined, (): undefined => undefined)
					.otherwise(
						(currency): SQL => eq(opportunity.compensationCurrency, currency),
					),
				periodWhere(filters.compensationPeriod),
			),
		);
