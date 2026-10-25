import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import {
	DATA_QUALITY,
	OPPORTUNITY_STATUS,
	OPPORTUNITY_TYPE,
} from "@app/schemas";
import type { FC, ReactElement } from "react";
import { FilterPanel } from "#/routes/_authenticated/_components/filter-panel.tsx";
import { FilterSelect } from "#/routes/_authenticated/_components/filter-select.tsx";
import {
	enumOptions,
	enumValueOf,
} from "#/routes/_authenticated/operations/_utils/enum-filter.ts";
import {
	opportunityStatusLabel,
	opportunityTypeLabel,
	qualityLabel,
} from "#/routes/_authenticated/operations/_utils/opportunity-labels.ts";
import { useReviewFilters } from "#/routes/_authenticated/operations/review/_hooks/use-review-filters.ts";
import {
	DUPLICATE_OPTIONS,
	duplicatesOf,
	duplicatesValue,
	hiddenOf,
	VISIBILITY_OPTIONS,
	visibilityValue,
} from "#/routes/_authenticated/operations/review/_utils/review-filters.ts";

const FIELD_ID = {
	TYPE: "review-filter-type",
	SOURCE: "review-filter-source",
	STATUS: "review-filter-status",
	QUALITY: "review-filter-quality",
	HIDDEN: "review-filter-hidden",
	DUPLICATES: "review-filter-duplicates",
} as const;

const TYPE_OPTIONS = enumOptions(OPPORTUNITY_TYPE, opportunityTypeLabel);
const STATUS_OPTIONS = enumOptions(OPPORTUNITY_STATUS, opportunityStatusLabel);
const QUALITY_OPTIONS = enumOptions(DATA_QUALITY, qualityLabel);

export const ReviewFilters: FC = (): ReactElement => {
	const filters = useReviewFilters();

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
				id={FIELD_ID.TYPE}
				label={M.FILTER_TYPE}
				value={filters.draft.type}
				options={TYPE_OPTIONS}
				onChange={(value) =>
					filters.onDraftChange({ type: enumValueOf(OPPORTUNITY_TYPE, value) })
				}
			/>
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
				options={STATUS_OPTIONS}
				onChange={(value) =>
					filters.onDraftChange({
						status: enumValueOf(OPPORTUNITY_STATUS, value),
					})
				}
			/>
			<FilterSelect
				id={FIELD_ID.QUALITY}
				label={M.FILTER_QUALITY}
				value={filters.draft.quality}
				options={QUALITY_OPTIONS}
				onChange={(value) =>
					filters.onDraftChange({ quality: enumValueOf(DATA_QUALITY, value) })
				}
			/>
			<FilterSelect
				id={FIELD_ID.HIDDEN}
				label={M.FILTER_HIDDEN}
				value={visibilityValue(filters.draft.hidden)}
				options={VISIBILITY_OPTIONS}
				onChange={(value) => filters.onDraftChange({ hidden: hiddenOf(value) })}
			/>
			<FilterSelect
				id={FIELD_ID.DUPLICATES}
				label={M.FILTER_DUPLICATES}
				value={duplicatesValue(filters.draft.duplicatesOnly)}
				options={DUPLICATE_OPTIONS}
				onChange={(value) =>
					filters.onDraftChange({ duplicatesOnly: duplicatesOf(value) })
				}
			/>
		</FilterPanel>
	);
};
