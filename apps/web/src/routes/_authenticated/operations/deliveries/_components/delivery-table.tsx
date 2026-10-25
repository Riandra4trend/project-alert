import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { NOTIFICATION_STATUS } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { DataTable } from "#/routes/_authenticated/_components/data-table.tsx";
import { FilterPanel } from "#/routes/_authenticated/_components/filter-panel.tsx";
import { FilterSelect } from "#/routes/_authenticated/_components/filter-select.tsx";
import { enumValueOf } from "#/routes/_authenticated/operations/_utils/enum-filter.ts";
import {
	NOTIFICATION_STATUS_OPTIONS,
	useDeliveryFilters,
} from "#/routes/_authenticated/operations/deliveries/_hooks/use-deliveries.ts";
import {
	type TDeliveryTableInput,
	useDeliveryTable,
} from "#/routes/_authenticated/operations/deliveries/_hooks/use-delivery-table.tsx";

const STATUS_FIELD_ID = "delivery-filter-status";

const DeliveryFilters: FC = (): ReactElement => {
	const filters = useDeliveryFilters();

	return (
		<FilterPanel
			activeCount={filters.activeCount}
			open={filters.open}
			onOpenChange={filters.onOpenChange}
			onApply={filters.onApply}
			onReset={filters.onReset}
			onClear={filters.onClear}
		>
			<FilterSelect
				id={STATUS_FIELD_ID}
				label={M.FILTER_STATUS}
				value={filters.draft.status}
				options={NOTIFICATION_STATUS_OPTIONS}
				onChange={(value) =>
					filters.onDraftChange({
						status: enumValueOf(NOTIFICATION_STATUS, value),
					})
				}
			/>
		</FilterPanel>
	);
};

export const DeliveryTable: FC<TDeliveryTableInput> = (props): ReactElement => {
	const table = useDeliveryTable(props);

	return (
		<DataTable
			table={table}
			emptyMessage={M.DELIVERIES_EMPTY}
			toolbar={<DeliveryFilters />}
			paginated
		/>
	);
};
