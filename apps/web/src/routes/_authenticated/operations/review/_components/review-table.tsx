import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import type { FC, ReactElement } from "react";
import { DataTable } from "#/routes/_authenticated/_components/data-table.tsx";
import { SearchBox } from "#/routes/_authenticated/_components/search-box.tsx";
import { ReviewFilters } from "#/routes/_authenticated/operations/review/_components/review-filters.tsx";
import { useReviewSearch } from "#/routes/_authenticated/operations/review/_hooks/use-review.ts";
import {
	type TReviewTableInput,
	useReviewTable,
} from "#/routes/_authenticated/operations/review/_hooks/use-review-table.tsx";

export const ReviewTable: FC<TReviewTableInput> = (props): ReactElement => {
	const table = useReviewTable(props);
	const search = useReviewSearch();

	return (
		<DataTable
			table={table}
			emptyMessage={M.REVIEW_EMPTY}
			toolbar={
				<>
					<SearchBox
						control={search}
						placeholder={M.SEARCH_PLACEHOLDER}
						label={M.SEARCH_PLACEHOLDER}
					/>
					<ReviewFilters />
				</>
			}
			paginated
		/>
	);
};
