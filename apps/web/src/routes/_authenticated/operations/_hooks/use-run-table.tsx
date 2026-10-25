import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import type { TSourceRun, TSourceRunList } from "@app/schemas";
import { createColumnHelper, type ReactTable } from "@tanstack/react-table";
import type { ReactElement } from "react";
import type { TTableFeatures } from "#/libs/table/features.ts";
import type { TListChange } from "#/libs/table/list-patch.ts";
import { usePagedTable } from "#/routes/_authenticated/operations/_hooks/use-paged-table.ts";
import {
	RunErrorCell,
	RunSourceCell,
	RunStatusCell,
} from "#/routes/_authenticated/operations/_components/run-cells.tsx";
import {
	formatDuration,
	formatOptionalDateTime,
} from "#/routes/_authenticated/operations/_utils/ops-format.ts";
import { runTriggerLabel } from "#/routes/_authenticated/operations/_utils/run-labels.ts";

const helper = createColumnHelper<TTableFeatures, TSourceRun>();
const MUTED = "text-muted-foreground whitespace-nowrap";
const NUMERIC = "tabular-nums text-right";

const getRowId = (run: TSourceRun): string => run.id;

const columns = helper.columns([
	helper.accessor("sourceName", {
		header: M.COLUMN_SOURCE,
		cell: (context): ReactElement => (
			<RunSourceCell run={context.row.original} />
		),
	}),
	helper.accessor("trigger", {
		header: M.COLUMN_TRIGGER,
		meta: { className: MUTED },
		cell: (context): string => runTriggerLabel(context.getValue()),
	}),
	helper.accessor("status", {
		header: M.COLUMN_STATUS,
		cell: (context): ReactElement => (
			<RunStatusCell run={context.row.original} />
		),
	}),
	helper.accessor("startedAt", {
		header: M.COLUMN_STARTED,
		meta: { className: MUTED },
		cell: (context): string =>
			formatOptionalDateTime(
				context.getValue() ?? context.row.original.createdAt,
			),
	}),
	helper.accessor("durationMs", {
		header: M.COLUMN_DURATION,
		meta: { className: MUTED },
		cell: (context): string => formatDuration(context.getValue()),
	}),
	helper.display({
		id: "error",
		header: M.COLUMN_ERROR,
		cell: (context): ReactElement => (
			<RunErrorCell run={context.row.original} />
		),
	}),
	helper.accessor("itemsSeen", {
		header: M.COLUMN_SEEN,
		meta: { className: NUMERIC },
	}),
	helper.accessor("itemsCreated", {
		header: M.COLUMN_CREATED,
		meta: { className: NUMERIC },
	}),
	helper.accessor("itemsUpdated", {
		header: M.COLUMN_UPDATED,
		meta: { className: NUMERIC },
	}),
	helper.accessor("itemsUnchanged", {
		header: M.COLUMN_UNCHANGED,
		meta: { className: NUMERIC },
	}),
	helper.accessor("itemsInvalid", {
		header: M.COLUMN_INVALID,
		meta: { className: NUMERIC },
	}),
	helper.accessor("requestsMade", {
		header: M.COLUMN_REQUESTS,
		meta: { className: NUMERIC },
	}),
]);

export type TRunTableInput = {
	list: TSourceRunList;
	onChange?: TListChange<string>;
};

export const useRunTable = (
	input: TRunTableInput,
): ReactTable<TTableFeatures, TSourceRun> =>
	usePagedTable({
		columns,
		data: input.list.items,
		getRowId,
		total: input.list.total,
		page: input.list.page,
		pageSize: input.list.pageSize,
		onChange: input.onChange,
	});
