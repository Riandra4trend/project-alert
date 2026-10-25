import { usePermissions } from "@app/components/guard/use-permissions";
import { PERMISSION } from "@app/permissions";
import { A, D } from "@mobily/ts-belt";
import { useQuery } from "@tanstack/react-query";
import type { TFilterOption } from "#/routes/_authenticated/_components/filter-select.tsx";
import {
	type TFilterPanel,
	useFilterPanel,
} from "#/routes/_authenticated/_hooks/use-filter-panel.ts";
import { sourceListOptions } from "#/routes/_authenticated/operations/_hooks/use-source-queries.ts";
import { reviewRouteApi } from "#/routes/_authenticated/operations/review/_hooks/use-review.ts";
import {
	countReviewFilters,
	EMPTY_REVIEW_FILTERS,
	type TReviewFilterValues,
} from "#/routes/_authenticated/operations/review/_utils/review-filters.ts";

export type TReviewFilters = TFilterPanel<TReviewFilterValues> & {
	sourceOptions: readonly TFilterOption[];
};

export const useReviewFilters = (): TReviewFilters => {
	const navigate = reviewRouteApi.useNavigate();
	const search = reviewRouteApi.useSearch();
	const { canAll } = usePermissions();
	const sources =
		useQuery({
			...sourceListOptions(),
			enabled: canAll([PERMISSION.SOURCE_READ]),
		}).data?.items ?? [];

	const panel = useFilterPanel({
		applied: {
			...EMPTY_REVIEW_FILTERS,
			...D.selectKeys(search, D.keys(EMPTY_REVIEW_FILTERS)),
		},
		empty: EMPTY_REVIEW_FILTERS,
		normalize: (values): TReviewFilterValues => values,
		count: countReviewFilters,
		commit: (values): void =>
			void navigate({
				search: (prev) => ({ ...prev, ...values, page: 1 }),
			}),
	});

	return {
		...panel,
		sourceOptions: A.map(
			sources,
			(source): TFilterOption => ({ value: source.id, label: source.name }),
		),
	};
};
