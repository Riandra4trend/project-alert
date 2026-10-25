import { Button } from "@app/components/ui/button";
import { DASHBOARD_MESSAGE } from "@app/messages";
import type { TSubscriptionSummary } from "@app/schemas";
import { Link } from "@tanstack/react-router";
import { CreditCard } from "lucide-react";
import type { FC, ReactElement } from "react";
import { match, P } from "ts-pattern";
import { daysLeftLabel, trialDaysLeft } from "#/libs/subscription/period.ts";
import { SubscriptionStatusBadge } from "#/routes/_authenticated/billing/_components/subscription-status-badge.tsx";
import {
	useRenderNow,
	useSubscriptionSummary,
} from "#/routes/_authenticated/billing/_hooks/use-subscription.ts";
import { CardLink } from "#/routes/_authenticated/dashboard/_components/card-link.tsx";
import {
	CardFailure,
	CardPending,
	DashboardCard,
} from "#/routes/_authenticated/dashboard/_components/dashboard-card.tsx";
import { planCallToAction } from "#/routes/_authenticated/dashboard/_utils/dashboard-labels.ts";

type TSubscriptionDetailsProps = {
	summary: TSubscriptionSummary;
	now: Date;
};

const SubscriptionDetails: FC<TSubscriptionDetailsProps> = (
	props,
): ReactElement => {
	const daysLeft = trialDaysLeft(props.summary, props.now);
	const callToAction = planCallToAction(props.summary);

	return (
		<>
			<div className="flex flex-wrap items-center gap-2">
				<p className="text-2xl font-semibold tracking-tight">
					{props.summary.planName}
				</p>
				<SubscriptionStatusBadge status={props.summary.status} />
			</div>
			{match(daysLeft)
				.with(P.number, (days) => (
					<dl className="grid grid-cols-[auto_1fr] gap-x-4 text-sm">
						<dt className="text-muted-foreground">{DASHBOARD_MESSAGE.TRIAL}</dt>
						<dd>{daysLeftLabel(days)}</dd>
					</dl>
				))
				.otherwise(() => null)}
			{callToAction !== null && (
				<Button asChild size="sm" className="self-start">
					<Link to="/billing">{callToAction}</Link>
				</Button>
			)}
		</>
	);
};

export const SubscriptionCard: FC = (): ReactElement => {
	const query = useSubscriptionSummary();
	const now = useRenderNow();

	return (
		<DashboardCard
			title={DASHBOARD_MESSAGE.SUBSCRIPTION}
			icon={CreditCard}
			action={<CardLink to="/billing" label={DASHBOARD_MESSAGE.MANAGE_PLAN} />}
		>
			{match(query)
				.with({ isSuccess: true }, (result) => (
					<SubscriptionDetails summary={result.data} now={now} />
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
