import { presentOnly } from "#/source/domain/normalization/present.ts";
import { A } from "@mobily/ts-belt";
import {
	COMPENSATION_PERIOD,
	QUALITY_ISSUE,
	type TCompensationPeriod,
	type TQualityIssue,
} from "@app/schemas";
import { match } from "ts-pattern";
import type { TCompensationDraft } from "#/opportunity/index.ts";

export type TCompensationParse = {
	compensation: TCompensationDraft;
	issues: readonly TQualityIssue[];
};

type TBounds = {
	low: number;
	high: number;
};

const PLAUSIBLE: Readonly<Record<TCompensationPeriod, TBounds>> = {
	[COMPENSATION_PERIOD.HOUR]: { low: 1, high: 2_000 },
	[COMPENSATION_PERIOD.DAY]: { low: 5, high: 20_000 },
	[COMPENSATION_PERIOD.WEEK]: { low: 20, high: 100_000 },
	[COMPENSATION_PERIOD.MONTH]: { low: 50, high: 1_000_000 },
	[COMPENSATION_PERIOD.YEAR]: { low: 500, high: 10_000_000 },
	[COMPENSATION_PERIOD.PROJECT]: { low: 1, high: 50_000_000 },
	[COMPENSATION_PERIOD.UNKNOWN]: { low: 1, high: 50_000_000 },
};

const CURRENCY_CODE = /^[A-Z]{3}$/;
const HOUR_LABEL = /^(hour|hourly|hr|per hour)$/;
const DAY_LABEL = /^(day|daily|per day)$/;
const WEEK_LABEL = /^(week|weekly|per week)$/;
const MONTH_LABEL = /^(month|monthly|per month)$/;
const YEAR_LABEL = /^(year|yearly|annual|annually|annum|per year|yr)$/;
const PROJECT_LABEL = /^(project|fixed|task|one-time|per project)$/;

export const EMPTY_COMPENSATION: TCompensationDraft = {
	min: null,
	max: null,
	currency: null,
	period: COMPENSATION_PERIOD.UNKNOWN,
	text: null,
};

export const periodFromLabel = (
	label: string | null | undefined,
): TCompensationPeriod =>
	match((label ?? "").trim().toLowerCase())
		.when(
			(value): boolean => HOUR_LABEL.test(value),
			(): TCompensationPeriod => COMPENSATION_PERIOD.HOUR,
		)
		.when(
			(value): boolean => DAY_LABEL.test(value),
			(): TCompensationPeriod => COMPENSATION_PERIOD.DAY,
		)
		.when(
			(value): boolean => WEEK_LABEL.test(value),
			(): TCompensationPeriod => COMPENSATION_PERIOD.WEEK,
		)
		.when(
			(value): boolean => MONTH_LABEL.test(value),
			(): TCompensationPeriod => COMPENSATION_PERIOD.MONTH,
		)
		.when(
			(value): boolean => YEAR_LABEL.test(value),
			(): TCompensationPeriod => COMPENSATION_PERIOD.YEAR,
		)
		.when(
			(value): boolean => PROJECT_LABEL.test(value),
			(): TCompensationPeriod => COMPENSATION_PERIOD.PROJECT,
		)
		.otherwise((): TCompensationPeriod => COMPENSATION_PERIOD.UNKNOWN);

export const currencyCode = (
	value: string | null | undefined,
): string | null => {
	const code = (value ?? "").trim().toUpperCase();
	return CURRENCY_CODE.test(code) ? code : null;
};

const positiveAmount = (value: number | null | undefined): number | null =>
	value !== null && value !== undefined && Number.isFinite(value) && value > 0
		? value
		: null;

export const isImplausible = (compensation: TCompensationDraft): boolean => {
	const bounds = PLAUSIBLE[compensation.period];
	const amounts = presentOnly([compensation.min, compensation.max]);
	const outOfRange = A.some(
		amounts,
		(amount): boolean => amount < bounds.low || amount > bounds.high,
	);
	const inverted =
		compensation.min !== null &&
		compensation.max !== null &&
		compensation.min > compensation.max;
	return outOfRange || inverted;
};

export const withPlausibility = (
	compensation: TCompensationDraft,
): TCompensationParse => ({
	compensation,
	issues: isImplausible(compensation)
		? [QUALITY_ISSUE.COMPENSATION_IMPLAUSIBLE]
		: [],
});

export const structuredCompensation = (
	compensation: TCompensationDraft,
): TCompensationParse =>
	withPlausibility({
		min: positiveAmount(compensation.min),
		max: positiveAmount(compensation.max),
		currency: currencyCode(compensation.currency),
		period: compensation.period,
		text: compensation.text?.trim() || null,
	});

export const hasAmount = (compensation: TCompensationDraft): boolean =>
	positiveAmount(compensation.min) !== null ||
	positiveAmount(compensation.max) !== null;
