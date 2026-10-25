import { Button } from "@app/components/ui/button";
import { DASHBOARD_MESSAGE } from "@app/messages";
import { OPPORTUNITY_TYPE } from "@app/schemas";
import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import { useSubscriptionSummary } from "#/routes/_authenticated/billing/_hooks/use-subscription.ts";
import { CardLink } from "#/routes/_authenticated/dashboard/_components/card-link.tsx";
import {
	CardFailure,
	CardPending,
	DashboardCard,
} from "#/routes/_authenticated/dashboard/_components/dashboard-card.tsx";
import { MatchColumn } from "#/routes/_authenticated/dashboard/_components/match-column.tsx";

const UpgradeTeaser: FC = (): ReactElement => (
	<div className="flex flex-col gap-3 rounded-md border border-dashed p-4">
		<p className="font-medium">{DASHBOARD_MESSAGE.MATCHES_LOCKED_TITLE}</p>
		<p className="text-sm text-muted-foreground">
			{DASHBOARD_MESSAGE.MATCHES_LOCKED}
		</p>
		<Button asChild size="sm" className="self-start">
			<Link to="/billing">{DASHBOARD_MESSAGE.SEE_PLANS}</Link>
		</Button>
	</div>
);

const MatchColumns: FC = (): ReactElement => (
	<div className="grid gap-6 lg:grid-cols-2">
		<MatchColumn type={OPPORTUNITY_TYPE.JOB} />
		<MatchColumn type={OPPORTUNITY_TYPE.FREELANCE_PROJECT} />
	</div>
);

export const RecentMatchesCard: FC = (): ReactElement => {
	const query = useSubscriptionSummary();

	return (
		<DashboardCard
			title={DASHBOARD_MESSAGE.RECENT_MATCHES}
			icon={Sparkles}
			action={
				<CardLink to="/alerts" label={DASHBOARD_MESSAGE.VIEW_ALL_MATCHES} />
			}
		>
			{match(query)
				.with(
					{ isSuccess: true, data: { entitlements: { alerts: true } } },
					() => <MatchColumns />,
				)
				.with({ isSuccess: true }, () => <UpgradeTeaser />)
				.with({ isError: true }, (result) => (
					<CardFailure onRetry={(): void => void result.refetch()} />
				))
				.otherwise(() => (
					<CardPending />
				))}
		</DashboardCard>
	);
};
