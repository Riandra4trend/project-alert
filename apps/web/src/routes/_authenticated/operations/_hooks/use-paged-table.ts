import {
	type PaginationState,
	type ReactTable,
	type RowData,
	type TableOptions,
	type Updater,
	useTable,
} from "@tanstack/react-table";
import { TABLE_FEATURES, type TTableFeatures } from "#/libs/table/features.ts";
import type { TListChange } from "#/libs/table/list-patch.ts";

export type TPagedTableOptions<TData extends RowData> = {
	columns: TableOptions<TTableFeatures, TData>["columns"];
	data: readonly TData[];
	getRowId: (row: TData) => string;
	total: number;
	page: number;
	pageSize: number;
	onChange?: TListChange<string>;
};

const resolvePagination = (
	updater: Updater<PaginationState>,
	previous: PaginationState,
): PaginationState =>
	typeof updater === "function" ? updater(previous) : updater;

export const usePagedTable = <TData extends RowData>(
	options: TPagedTableOptions<TData>,
): ReactTable<TTableFeatures, TData> => {
	const pagination: PaginationState = {
		pageIndex: options.page - 1,
		pageSize: options.pageSize,
	};

	return useTable({
		features: TABLE_FEATURES,
		enableSorting: false,
		manualPagination: true,
		rowCount: options.total,
		columns: options.columns,
		data: options.data,
		getRowId: options.getRowId,
		state: { pagination },
		onPaginationChange: (updater): void => {
			const next = resolvePagination(updater, pagination);
			options.onChange?.({
				page: next.pageIndex + 1,
				pageSize: next.pageSize,
			});
		},
	});
};
