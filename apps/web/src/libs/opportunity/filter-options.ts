import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import type { TFacetCount } from "@app/schemas";
import { A, D } from "@mobily/ts-belt";

export type TOption = {
	value: string;
	label: string;
};

export type TLabelMap = Readonly<Record<string, string>>;

export const WITHIN_DAYS_OPTIONS: readonly number[] = [1, 3, 7, 14, 30];

export const labelOf = (
	labels: TLabelMap,
	key: string,
	fallback: string,
): string => D.get(labels, key) ?? fallback;

export const facetOptions = (
	facets: readonly TFacetCount[],
	labels: TLabelMap,
): readonly TOption[] =>
	A.map(facets, (facet) => ({
		value: facet.key,
		label: `${labelOf(labels, facet.key, facet.label)} (${String(facet.count)})`,
	}));

export const labelOptions = (
	labels: TLabelMap,
	excluded: readonly string[],
): readonly TOption[] =>
	A.filterMap(D.toPairs(labels), ([value, label]) =>
		A.includes(excluded, value) ? undefined : { value, label },
	);

export const withinLabel = (days: number): string =>
	days === 1
		? OPPORTUNITY_UI_MESSAGE.WITHIN_DAY
		: `${String(days)} ${OPPORTUNITY_UI_MESSAGE.WITHIN_DAYS}`;

export const WITHIN_OPTIONS: readonly TOption[] = A.map(
	WITHIN_DAYS_OPTIONS,
	(days) => ({ value: String(days), label: withinLabel(days) }),
);
