import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { RUN_STATUS } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { FilterPanel } from "#/routes/_authenticated/_components/filter-panel.tsx";
import { FilterSelect } from "#/routes/_authenticated/_components/filter-select.tsx";
import { enumValueOf } from "#/routes/_authenticated/operations/_utils/enum-filter.ts";
import {
	RUN_STATUS_OPTIONS,
	useRunFilters,
} from "#/routes/_authenticated/operations/runs/_hooks/use-runs.ts";

const FIELD_ID = {
	SOURCE: "run-filter-source",
	STATUS: "run-filter-status",
} as const;

export const RunFilters: FC = (): ReactElement => {
	const filters = useRunFilters();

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
				id={FIELD_ID.SOURCE}
				label={M.FILTER_SOURCE}
				value={filters.draft.sourceId}
				options={filters.sourceOptions}
				onChange={(sourceId) => filters.onDraftChange({ sourceId })}
			/>
			<FilterSelect
				id={FIELD_ID.STATUS}
				label={M.FILTER_STATUS}
				value={filters.draft.status}
				options={RUN_STATUS_OPTIONS}
				onChange={(value) =>
					filters.onDraftChange({ status: enumValueOf(RUN_STATUS, value) })
				}
			/>
		</FilterPanel>
	);
};
