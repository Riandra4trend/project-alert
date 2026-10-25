import { Button } from "@app/components/ui/button";
import { DASHBOARD_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import { Link } from "@tanstack/react-router";
import { Bookmark } from "lucide-react";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import { CardLink } from "#/routes/_authenticated/dashboard/_components/card-link.tsx";
import {
	CardFailure,
	CardPending,
	DashboardCard,
} from "#/routes/_authenticated/dashboard/_components/dashboard-card.tsx";
import { StatList } from "#/routes/_authenticated/dashboard/_components/stat-list.tsx";
import {
	useSavedOpportunityCount,
	useSavedSearches,
} from "#/routes/_authenticated/dashboard/_hooks/use-dashboard.ts";

type TSavedDetailsProps = {
	opportunities: number;
	searches: number;
};

const SavedDetails: FC<TSavedDetailsProps> = (props): ReactElement => (
	<>
		<StatList
			items={[
				{
					label: DASHBOARD_MESSAGE.SAVED_OPPORTUNITIES,
					value: String(props.opportunities),
				},
				{
					label: DASHBOARD_MESSAGE.SAVED_SEARCHES,
					value: String(props.searches),
				},
			]}
		/>
		{props.opportunities + props.searches === 0 && (
			<>
				<p className="text-sm text-muted-foreground">
					{DASHBOARD_MESSAGE.SAVED_EMPTY}
				</p>
				<Button asChild size="sm" variant="outline" className="self-start">
					<Link to="/opportunities">{DASHBOARD_MESSAGE.BROWSE}</Link>
				</Button>
			</>
		)}
	</>
);

export const SavedCard: FC = (): ReactElement => {
	const saved = useSavedOpportunityCount();
	const searches = useSavedSearches();

	return (
		<DashboardCard
			title={DASHBOARD_MESSAGE.SAVED}
			icon={Bookmark}
			action={<CardLink to="/saved" label={DASHBOARD_MESSAGE.VIEW_SAVED} />}
		>
			{match({ saved, searches })
				.with(
					{ saved: { isSuccess: true }, searches: { isSuccess: true } },
					(result) => (
						<SavedDetails
							opportunities={result.saved.data.total}
							searches={A.length(result.searches.data.items)}
						/>
					),
				)
				.with({ saved: { isError: true } }, (result) => (
					<CardFailure onRetry={(): void => void result.saved.refetch()} />
				))
				.with({ searches: { isError: true } }, (result) => (
					<CardFailure onRetry={(): void => void result.searches.refetch()} />
				))
				.otherwise(() => (
					<CardPending />
				))}
		</DashboardCard>
	);
};
