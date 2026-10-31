import { Stagger, StaggerItem } from "@app/components/motion/stagger";
import { CardGridSkeleton } from "@app/components/skeleton/card-grid-skeleton";
import { ALERTS_UI_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import { statusOf } from "#/libs/alerts/alerts-search.ts";
import { labelOptions } from "#/libs/opportunity/filter-options.ts";
import { EmptyState } from "#/routes/_authenticated/_components/empty-state.tsx";
import { FilterSelect } from "#/routes/_authenticated/_components/filter-select.tsx";
import { AlertsPager } from "#/routes/_authenticated/alerts/_components/alerts-pager.tsx";
import { HistoryRow } from "#/routes/_authenticated/alerts/_components/history-row.tsx";
import {
	LIST_VIEW,
	SETTINGS_FIELD_ID,
} from "#/routes/_authenticated/alerts/_constants/alerts-view.ts";
import { useAlertHistory } from "#/routes/_authenticated/alerts/_hooks/use-alert-history.ts";
import {
	useAlertsSearch,
	useAlertsSearchChange,
} from "#/routes/_authenticated/alerts/_hooks/use-alerts-search.ts";

const MESSAGE = ALERTS_UI_MESSAGE.HISTORY;

const STATUS_OPTIONS = labelOptions(MESSAGE.STATUS_LABEL, []);

export const AlertHistoryTab: FC = (): ReactElement => {
	const history = useAlertHistory();
	const search = useAlertsSearch();
	const onChange = useAlertsSearchChange();

	return (
		<div className="flex flex-col gap-4">
			<div className="w-full sm:max-w-60">
				<FilterSelect
					id={SETTINGS_FIELD_ID.STATUS_FILTER}
					label={MESSAGE.STATUS_FILTER}
					value={search.status}
					options={STATUS_OPTIONS}
					onChange={(value) =>
						onChange({ status: statusOf(value), page: undefined })
					}
				/>
			</div>
			{match(history)
				.with({ view: LIST_VIEW.READY }, (ready) =>
					A.isEmpty(ready.list.items) ? (
						<EmptyState message={MESSAGE.EMPTY} />
					) : (
						<section
							aria-label={MESSAGE.LIST_LABEL}
							className="flex flex-col gap-4"
						>
							<Stagger className="flex flex-col gap-3">
								{A.map(ready.list.items, (item) => (
									<StaggerItem key={item.id}>
										<HistoryRow item={item} />
									</StaggerItem>
								))}
							</Stagger>
							<AlertsPager
								page={ready.list.page}
								pageSize={ready.list.pageSize}
								total={ready.list.total}
								onPageChange={(page) => onChange({ page })}
							/>
						</section>
					),
				)
				.with({ view: LIST_VIEW.ERROR }, () => (
					<EmptyState message={MESSAGE.LOAD_FAILED} />
				))
				.otherwise(() => (
					<CardGridSkeleton
						count={3}
						className="sm:grid-cols-1 lg:grid-cols-1"
					/>
				))}
		</div>
	);
};
