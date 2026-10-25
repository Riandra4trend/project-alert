import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import {
	OPPORTUNITY_ADMIN_SORT,
	type TOpportunityAdmin,
	type TOpportunityAdminList,
	type TOpportunityAdminSort,
	type TSortDirection,
} from "@app/schemas";
import { createColumnHelper, type ReactTable } from "@tanstack/react-table";
import type { ReactElement } from "react";
import type { TTableFeatures } from "#/libs/table/features.ts";
import type { TListChange } from "#/libs/table/list-patch.ts";
import { useServerTable } from "#/routes/_authenticated/_hooks/use-server-table.ts";
import { ToneBadge } from "#/routes/_authenticated/operations/_components/tone-badge.tsx";
import {
	matchStatusLabel,
	opportunityStatusLabel,
	opportunityTypeLabel,
} from "#/routes/_authenticated/operations/_utils/opportunity-labels.ts";
import { formatOptionalDateTime } from "#/routes/_authenticated/operations/_utils/ops-format.ts";
import { opportunityStatusTone } from "#/routes/_authenticated/operations/_utils/tone.ts";
import {
	ReviewActionsCell,
	ReviewQualityCell,
	ReviewTitleCell,
} from "#/routes/_authenticated/operations/review/_components/review-cells.tsx";

const helper = createColumnHelper<TTableFeatures, TOpportunityAdmin>();
const MUTED = "text-muted-foreground whitespace-nowrap";

const SORT_KEYS: readonly TOpportunityAdminSort[] = [
	OPPORTUNITY_ADMIN_SORT.FIRST_SEEN_AT,
	OPPORTUNITY_ADMIN_SORT.LAST_SEEN_AT,
	OPPORTUNITY_ADMIN_SORT.PUBLISHED_AT,
];

const getRowId = (item: TOpportunityAdmin): string => item.id;

const columns = helper.columns([
	helper.accessor("title", {
		header: M.COLUMN_TITLE,
		enableSorting: false,
		enableHiding: false,
		cell: (context): ReactElement => (
			<ReviewTitleCell item={context.row.original} />
		),
	}),
	helper.accessor("type", {
		header: M.COLUMN_TYPE,
		enableSorting: false,
		meta: { className: MUTED },
		cell: (context): string => opportunityTypeLabel(context.getValue()),
	}),
	helper.accessor("sourceName", {
		header: M.COLUMN_SOURCE,
		enableSorting: false,
		meta: { className: MUTED },
	}),
	helper.accessor("status", {
		header: M.COLUMN_STATUS,
		enableSorting: false,
		cell: (context): ReactElement => (
			<ToneBadge
				tone={opportunityStatusTone(context.getValue())}
				label={opportunityStatusLabel(context.getValue())}
			/>
		),
	}),
	helper.accessor("quality", {
		header: M.COLUMN_QUALITY,
		enableSorting: false,
		cell: (context): ReactElement => (
			<ReviewQualityCell item={context.row.original} />
		),
	}),
	helper.accessor("matchStatus", {
		header: M.COLUMN_MATCH,
		enableSorting: false,
		meta: { className: MUTED },
		cell: (context): string => matchStatusLabel(context.getValue()),
	}),
	helper.accessor("publishedAt", {
		header: M.COLUMN_PUBLISHED,
		meta: { className: MUTED },
		cell: (context): string => formatOptionalDateTime(context.getValue()),
	}),
	helper.accessor("firstSeenAt", {
		header: M.COLUMN_FIRST_SEEN,
		meta: { className: MUTED },
		cell: (context): string => formatOptionalDateTime(context.getValue()),
	}),
	helper.accessor("lastSeenAt", {
		header: M.COLUMN_LAST_SEEN,
		meta: { className: MUTED },
		cell: (context): string => formatOptionalDateTime(context.getValue()),
	}),
	helper.display({
		id: "actions",
		header: M.COLUMN_ACTIONS,
		enableHiding: false,
		meta: { className: "text-right" },
		cell: (context): ReactElement => (
			<ReviewActionsCell item={context.row.original} />
		),
	}),
]);

export type TReviewTableInput = {
	list: TOpportunityAdminList;
	sortBy: TOpportunityAdminSort;
	sortDir: TSortDirection;
	onChange: TListChange<TOpportunityAdminSort>;
};

export const useReviewTable = (
	input: TReviewTableInput,
): ReactTable<TTableFeatures, TOpportunityAdmin> =>
	useServerTable({
		columns,
		data: input.list.items,
		getRowId,
		total: input.list.total,
		page: input.list.page,
		pageSize: input.list.pageSize,
		sortBy: input.sortBy,
		sortDir: input.sortDir,
		sortKeys: SORT_KEYS,
		onChange: input.onChange,
	});
