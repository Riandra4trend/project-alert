import {
	CATEGORY_LABEL,
	EMPLOYMENT_TYPE_LABEL,
	INDUSTRY_LABEL,
	PRICING_MODEL_LABEL,
	REGION_LABEL,
	REMOTE_TYPE_LABEL,
	SENIORITY_LABEL,
} from "@app/messages";
import {
	CURRENCY,
	EMPLOYMENT_TYPE,
	INDUSTRY,
	OPPORTUNITY_CATEGORY,
	PRICING_MODEL,
	REGION,
	REMOTE_TYPE,
	SENIORITY,
	type TCurrency,
	type TEmploymentType,
	type TIndustry,
	type TOpportunityCategory,
	type TPricingModel,
	type TRegion,
	type TRemoteType,
	type TSeniority,
} from "@app/schemas";
import { A, D } from "@mobily/ts-belt";
import {
	labelOptions,
	type TOption,
} from "#/libs/opportunity/filter-options.ts";

export const NONE_VALUE = "__none__";

export const SENIORITY_KEYS: readonly TSeniority[] = D.values(SENIORITY);
export const EMPLOYMENT_TYPE_KEYS: readonly TEmploymentType[] =
	D.values(EMPLOYMENT_TYPE);
export const PRICING_MODEL_KEYS: readonly TPricingModel[] =
	D.values(PRICING_MODEL);
export const REMOTE_TYPE_KEYS: readonly TRemoteType[] = D.values(REMOTE_TYPE);
export const REGION_KEYS: readonly TRegion[] = D.values(REGION);
export const CATEGORY_KEYS: readonly TOpportunityCategory[] =
	D.values(OPPORTUNITY_CATEGORY);
export const INDUSTRY_KEYS: readonly TIndustry[] = D.values(INDUSTRY);
export const CURRENCY_KEYS: readonly TCurrency[] = D.values(CURRENCY);

export const SENIORITY_OPTIONS: readonly TOption[] = labelOptions(
	SENIORITY_LABEL,
	[SENIORITY.UNKNOWN],
);
export const EMPLOYMENT_TYPE_OPTIONS: readonly TOption[] = labelOptions(
	EMPLOYMENT_TYPE_LABEL,
	[EMPLOYMENT_TYPE.UNKNOWN],
);
export const PRICING_MODEL_OPTIONS: readonly TOption[] = labelOptions(
	PRICING_MODEL_LABEL,
	[PRICING_MODEL.UNKNOWN],
);
export const REMOTE_TYPE_OPTIONS: readonly TOption[] = labelOptions(
	REMOTE_TYPE_LABEL,
	[REMOTE_TYPE.UNKNOWN],
);
export const REGION_OPTIONS: readonly TOption[] = labelOptions(
	REGION_LABEL,
	[],
);
export const CATEGORY_OPTIONS: readonly TOption[] = labelOptions(
	CATEGORY_LABEL,
	[],
);
export const INDUSTRY_OPTIONS: readonly TOption[] = labelOptions(
	INDUSTRY_LABEL,
	[],
);
export const CURRENCY_OPTIONS: readonly TOption[] = A.map(
	CURRENCY_KEYS,
	(currency) => ({ value: currency, label: currency }),
);
