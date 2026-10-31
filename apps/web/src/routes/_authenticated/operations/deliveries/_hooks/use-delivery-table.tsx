import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import type { TNotificationAdmin, TNotificationAdminList } from "@app/schemas";
import { createColumnHelper, type ReactTable } from "@tanstack/react-table";
import type { ReactElement } from "react";
import type { TTableFeatures } from "#/libs/table/features.ts";
import type { TListChange } from "#/libs/table/list-patch.ts";
import { TruncatedText } from "#/routes/_authenticated/operations/_components/truncated-text.tsx";
import { usePagedTable } from "#/routes/_authenticated/operations/_hooks/use-paged-table.ts";
import { notificationKindLabel } from "#/routes/_authenticated/operations/_utils/notification-labels.ts";
import { formatOptionalDateTime } from "#/routes/_authenticated/operations/_utils/ops-format.ts";
import {
	DeliveryOpportunityCell,
	DeliveryRetryCell,
	DeliveryStatusCell,
} from "#/routes/_authenticated/operations/deliveries/_components/delivery-cells.tsx";

const helper = createColumnHelper<TTableFeatures, TNotificationAdmin>();
const MUTED = "text-muted-foreground whitespace-nowrap";

const getRowId = (notification: TNotificationAdmin): string => notification.id;

const columns = helper.columns([
	helper.accessor("userEmail", {
		header: M.COLUMN_RECIPIENT,
		meta: { className: "font-medium" },
	}),
	helper.accessor("opportunityTitle", {
		header: M.COLUMN_OPPORTUNITY,
		cell: (context): ReactElement => (
			<DeliveryOpportunityCell notification={context.row.original} />
		),
	}),
	helper.accessor("kind", {
		header: M.COLUMN_KIND,
		meta: { className: MUTED },
		cell: (context): string => notificationKindLabel(context.getValue()),
	}),
	helper.accessor("status", {
		header: M.COLUMN_STATUS,
		cell: (context): ReactElement => (
			<DeliveryStatusCell notification={context.row.original} />
		),
	}),
	helper.accessor("attempts", {
		header: M.COLUMN_ATTEMPTS,
		meta: { className: "tabular-nums text-right" },
	}),
	helper.accessor("createdAt", {
		header: M.COLUMN_CREATED,
		meta: { className: MUTED },
		cell: (context): string => formatOptionalDateTime(context.getValue()),
	}),
	helper.accessor("sentAt", {
		header: M.COLUMN_SENT,
		meta: { className: MUTED },
		cell: (context): string => formatOptionalDateTime(context.getValue()),
	}),
	helper.accessor("lastError", {
		header: M.COLUMN_LAST_ERROR,
		cell: (context): ReactElement => (
			<TruncatedText text={context.getValue()} />
		),
	}),
	helper.display({
		id: "actions",
		header: M.COLUMN_ACTIONS,
		enableHiding: false,
		meta: { className: "text-right" },
		cell: (context): ReactElement => (
			<DeliveryRetryCell notification={context.row.original} />
		),
	}),
]);

export type TDeliveryTableInput = {
	list: TNotificationAdminList;
	onChange: TListChange<string>;
};

export const useDeliveryTable = (
	input: TDeliveryTableInput,
): ReactTable<TTableFeatures, TNotificationAdmin> =>
	usePagedTable({
		columns,
		data: input.list.items,
		getRowId,
		total: input.list.total,
		page: input.list.page,
		pageSize: input.list.pageSize,
		onChange: input.onChange,
	});
