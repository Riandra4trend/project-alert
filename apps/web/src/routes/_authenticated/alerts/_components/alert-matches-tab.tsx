import { Stagger, StaggerItem } from "@app/components/motion/stagger";
import { CardGridSkeleton } from "@app/components/skeleton/card-grid-skeleton";
import { StatusTabs, type TStatusTab } from "@app/components/ui/status-tabs";
import { ALERTS_UI_MESSAGE } from "@app/messages";
import type { TMatchList } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Sparkles, UserRound } from "lucide-react";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import {
	MATCH_TYPE_FILTER,
	type TMatchTypeFilter,
	typeFilterOf,
	typeOfFilter,
} from "#/libs/alerts/alerts-search.ts";
import { EmptyState } from "#/routes/_authenticated/_components/empty-state.tsx";
import { AlertsNotice } from "#/routes/_authenticated/alerts/_components/alerts-notice.tsx";
import { AlertsPager } from "#/routes/_authenticated/alerts/_components/alerts-pager.tsx";
import { MatchCard } from "#/routes/_authenticated/alerts/_components/match-card.tsx";
import { LIST_VIEW } from "#/routes/_authenticated/alerts/_constants/alerts-view.ts";
import {
	useAlertMatches,
	useMatchFeedback,
} from "#/routes/_authenticated/alerts/_hooks/use-alert-matches.ts";
import {
	useAlertsSearch,
	useAlertsSearchChange,
} from "#/routes/_authenticated/alerts/_hooks/use-alerts-search.ts";

const MESSAGE = ALERTS_UI_MESSAGE.MATCHES;

const TYPE_TABS: readonly TStatusTab<TMatchTypeFilter>[] = [
	{ value: MATCH_TYPE_FILTER.ALL, label: MESSAGE.TYPE_ALL },
	{ value: MATCH_TYPE_FILTER.JOB, label: MESSAGE.TYPE_JOBS },
	{ value: MATCH_TYPE_FILTER.PROJECT, label: MESSAGE.TYPE_PROJECTS },
];

type TMatchListViewProps = {
	list: TMatchList;
	now: Date;
};

const MatchListView: FC<TMatchListViewProps> = (props): ReactElement => {
	const feedback = useMatchFeedback();
	const onChange = useAlertsSearchChange();

	return A.isEmpty(props.list.items) ? (
		<AlertsNotice
			icon={UserRound}
			title={MESSAGE.EMPTY_TITLE}
			description={MESSAGE.EMPTY_DESCRIPTION}
			actionLabel={MESSAGE.EMPTY_ACTION}
			actionTo="/profile"
		/>
	) : (
		<section aria-label={MESSAGE.LIST_LABEL} className="flex flex-col gap-4">
			<Stagger className="flex flex-col gap-3">
				{A.map(props.list.items, (item) => (
					<StaggerItem key={item.id}>
						<MatchCard match={item} now={props.now} feedback={feedback} />
					</StaggerItem>
				))}
			</Stagger>
			<AlertsPager
				page={props.list.page}
				pageSize={props.list.pageSize}
				total={props.list.total}
				onPageChange={(page) => onChange({ page })}
			/>
		</section>
	);
};

export const AlertMatchesTab: FC = (): ReactElement => {
	const matches = useAlertMatches();
	const search = useAlertsSearch();
	const onChange = useAlertsSearchChange();

	return match(matches)
		.with({ view: LIST_VIEW.LOCKED }, () => (
			<AlertsNotice
				icon={Sparkles}
				title={MESSAGE.LOCKED_TITLE}
				description={MESSAGE.LOCKED_DESCRIPTION}
				actionLabel={MESSAGE.LOCKED_ACTION}
				actionTo="/billing"
			/>
		))
		.otherwise((state) => (
			<div className="flex flex-col gap-4">
				<StatusTabs
					label={MESSAGE.TYPE_FILTER}
					tabs={TYPE_TABS}
					value={typeFilterOf(search.type)}
					onChange={(value) =>
						onChange({ type: typeOfFilter(value), page: undefined })
					}
				/>
				{match(state)
					.with({ view: LIST_VIEW.READY }, (ready) => (
						<MatchListView list={ready.list} now={ready.now} />
					))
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
		));
};
