import {
	RUN_STATUS,
	type TSourceRunList,
	type TSourceRunListInput,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import type { TListChange } from "#/libs/table/list-patch.ts";
import type { TFilterOption } from "#/routes/_authenticated/_components/filter-select.tsx";
import {
	definedCount,
	type TFilterPanel,
	useFilterPanel,
} from "#/routes/_authenticated/_hooks/use-filter-panel.ts";
import {
	sourceRunsOptions,
	useSourceList,
} from "#/routes/_authenticated/operations/_hooks/use-source-queries.ts";
import { enumOptions } from "#/routes/_authenticated/operations/_utils/enum-filter.ts";
import { runStatusLabel } from "#/routes/_authenticated/operations/_utils/run-labels.ts";

const runsRouteApi = getRouteApi("/_authenticated/operations/runs/");

export type TRunFilterValues = {
	sourceId: TSourceRunListInput["sourceId"];
	status: TSourceRunListInput["status"];
};

const EMPTY: TRunFilterValues = { sourceId: undefined, status: undefined };

export const RUN_STATUS_OPTIONS: readonly TFilterOption[] = enumOptions(
	RUN_STATUS,
	runStatusLabel,
);

export const useRunList = (): TSourceRunList =>
	useSuspenseQuery(sourceRunsOptions(runsRouteApi.useSearch())).data;

export const useRunListChange = (): TListChange<string> => {
	const navigate = runsRouteApi.useNavigate();
	return (patch): void => {
		void navigate({
			search: (prev) => ({
				...prev,
				page: patch.page ?? prev.page,
				pageSize: patch.pageSize ?? prev.pageSize,
			}),
		});
	};
};

export type TRunFilters = TFilterPanel<TRunFilterValues> & {
	sourceOptions: readonly TFilterOption[];
};

export const useRunFilters = (): TRunFilters => {
	const navigate = runsRouteApi.useNavigate();
	const search = runsRouteApi.useSearch();
	const sources = useSourceList().data.items;

	const panel = useFilterPanel({
		applied: { sourceId: search.sourceId, status: search.status },
		empty: EMPTY,
		normalize: (values): TRunFilterValues => values,
		count: (values): number => definedCount([values.sourceId, values.status]),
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
