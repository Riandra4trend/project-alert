import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import type { TSource } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import {
	createColumnHelper,
	type ReactTable,
	useTable,
} from "@tanstack/react-table";
import type { ReactElement } from "react";
import { TABLE_FEATURES, type TTableFeatures } from "#/libs/table/features.ts";
import { ToneBadge } from "#/routes/_authenticated/operations/_components/tone-badge.tsx";
import { TruncatedText } from "#/routes/_authenticated/operations/_components/truncated-text.tsx";
import { opportunityTypeLabel } from "#/routes/_authenticated/operations/_utils/opportunity-labels.ts";
import {
	formatOptionalDateTime,
	formatRate,
} from "#/routes/_authenticated/operations/_utils/ops-format.ts";
import {
	accessMethodLabel,
	credentialLabel,
	sourceCategoryLabel,
	sourceHealthLabel,
	sourceStatusLabel,
} from "#/routes/_authenticated/operations/_utils/source-labels.ts";
import { sortFailingFirst } from "#/routes/_authenticated/operations/_utils/source-summary.ts";
import {
	sourceHealthTone,
	sourceStatusTone,
} from "#/routes/_authenticated/operations/_utils/tone.ts";
import {
	SourceActionsCell,
	SourceNameCell,
} from "#/routes/_authenticated/operations/sources/_components/source-cells.tsx";
import { SourceEnabledCell } from "#/routes/_authenticated/operations/sources/_components/source-enabled-cell.tsx";

const helper = createColumnHelper<TTableFeatures, TSource>();
const MUTED = "text-muted-foreground whitespace-nowrap";
const NUMERIC = "tabular-nums text-right";
const TYPE_SEPARATOR = ", ";

const getRowId = (source: TSource): string => source.id;

const columns = helper.columns([
	helper.accessor("name", {
		header: M.COLUMN_NAME,
		enableHiding: false,
		cell: (context): ReactElement => (
			<SourceNameCell source={context.row.original} />
		),
	}),
	helper.accessor("category", {
		header: M.COLUMN_CATEGORY,
		meta: { className: MUTED },
		cell: (context): string => sourceCategoryLabel(context.getValue()),
	}),
	helper.accessor("opportunityTypes", {
		header: M.COLUMN_TYPES,
		meta: { className: MUTED },
		cell: (context): string =>
			A.join(A.map(context.getValue(), opportunityTypeLabel), TYPE_SEPARATOR),
	}),
	helper.accessor("accessMethod", {
		header: M.COLUMN_ACCESS,
		meta: { className: MUTED },
		cell: (context): string => accessMethodLabel(context.getValue()),
	}),
	helper.accessor("enabled", {
		header: M.COLUMN_ENABLED,
		cell: (context): ReactElement => (
			<SourceEnabledCell source={context.row.original} />
		),
	}),
	helper.accessor("status", {
		header: M.COLUMN_STATUS,
		cell: (context): ReactElement => (
			<ToneBadge
				tone={sourceStatusTone(context.getValue())}
				label={sourceStatusLabel(context.getValue())}
			/>
		),
	}),
	helper.accessor("health", {
		header: M.COLUMN_HEALTH,
		cell: (context): ReactElement => (
			<ToneBadge
				tone={sourceHealthTone(context.getValue())}
				label={sourceHealthLabel(context.getValue())}
			/>
		),
	}),
	helper.accessor("lastRunAt", {
		header: M.COLUMN_LAST_RUN,
		meta: { className: MUTED },
		cell: (context): string => formatOptionalDateTime(context.getValue()),
	}),
	helper.accessor("lastSuccessAt", {
		header: M.COLUMN_LAST_SUCCESS,
		meta: { className: MUTED },
		cell: (context): string => formatOptionalDateTime(context.getValue()),
	}),
	helper.accessor("consecutiveFailures", {
		header: M.COLUMN_FAILURES,
		meta: { className: NUMERIC },
	}),
	helper.accessor("lastError", {
		header: M.COLUMN_LAST_ERROR,
		cell: (context): ReactElement => (
			<TruncatedText text={context.getValue()} />
		),
	}),
	helper.accessor("nextRunAt", {
		header: M.COLUMN_NEXT_RUN,
		meta: { className: MUTED },
		cell: (context): string => formatOptionalDateTime(context.getValue()),
	}),
	helper.accessor("opportunityCount", {
		header: M.COLUMN_OPPORTUNITIES,
		meta: { className: NUMERIC },
	}),
	helper.accessor("successRate7d", {
		header: M.COLUMN_SUCCESS_RATE,
		meta: { className: NUMERIC },
		cell: (context): string => formatRate(context.getValue()),
	}),
	helper.display({
		id: "credentials",
		header: M.COLUMN_CREDENTIALS,
		meta: { className: MUTED },
		cell: (context): string => credentialLabel(context.row.original),
	}),
	helper.display({
		id: "actions",
		header: M.COLUMN_ACTIONS,
		enableHiding: false,
		meta: { className: "text-right" },
		cell: (context): ReactElement => (
			<SourceActionsCell source={context.row.original} />
		),
	}),
]);

export const useSourceTable = (
	sources: readonly TSource[],
): ReactTable<TTableFeatures, TSource> =>
	useTable({
		features: TABLE_FEATURES,
		enableSorting: false,
		columns,
		data: sortFailingFirst(sources),
		getRowId,
	});
