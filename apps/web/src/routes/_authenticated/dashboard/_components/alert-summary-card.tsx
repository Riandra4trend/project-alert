import { Button } from "@app/components/ui/button";
import { DASHBOARD_MESSAGE } from "@app/messages";
import type { TMatchSummary } from "@app/schemas";
import { Link } from "@tanstack/react-router";
import { BellRing } from "lucide-react";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import { CardLink } from "#/routes/_authenticated/dashboard/_components/card-link.tsx";
import {
	CardFailure,
	CardPending,
	DashboardCard,
} from "#/routes/_authenticated/dashboard/_components/dashboard-card.tsx";
import { StatList } from "#/routes/_authenticated/dashboard/_components/stat-list.tsx";
import { useMatchSummary } from "#/routes/_authenticated/dashboard/_hooks/use-dashboard.ts";
import { onOffLabel } from "#/routes/_authenticated/dashboard/_utils/dashboard-labels.ts";

type TAlertSummaryDetailsProps = {
	summary: TMatchSummary;
};

const AlertSummaryDetails: FC<TAlertSummaryDetailsProps> = (
	props,
): ReactElement => (
	<>
		<StatList
			items={[
				{
					label: DASHBOARD_MESSAGE.TOTAL_MATCHES,
					value: String(props.summary.total),
				},
				{
					label: DASHBOARD_MESSAGE.LAST_7_DAYS,
					value: String(props.summary.last7Days),
				},
				{
					label: DASHBOARD_MESSAGE.ALERTS,
					value: onOffLabel(props.summary.alertsEnabled),
				},
			]}
		/>
		{props.summary.total === 0 && (
			<>
				<p className="text-sm text-muted-foreground">
					{DASHBOARD_MESSAGE.NO_ALERTS_YET}
				</p>
				<Button asChild size="sm" variant="outline" className="self-start">
					<Link to="/profile">{DASHBOARD_MESSAGE.PROFILE_EDIT}</Link>
				</Button>
			</>
		)}
	</>
);

export const AlertSummaryCard: FC = (): ReactElement => {
	const query = useMatchSummary();

	return (
		<DashboardCard
			title={DASHBOARD_MESSAGE.ALERT_SUMMARY}
			icon={BellRing}
			action={
				<CardLink to="/alerts" label={DASHBOARD_MESSAGE.VIEW_ALL_MATCHES} />
			}
		>
			{match(query)
				.with({ isSuccess: true }, (result) => (
					<AlertSummaryDetails summary={result.data} />
				))
				.with({ isError: true }, (result) => (
					<CardFailure onRetry={(): void => void result.refetch()} />
				))
				.otherwise(() => (
					<CardPending />
				))}
		</DashboardCard>
	);
};
