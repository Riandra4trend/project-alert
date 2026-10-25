import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { A } from "@mobily/ts-belt";
import { Link } from "@tanstack/react-router";
import { CreditCard, Database, MailCheck, ShieldCheck } from "lucide-react";
import type { FC, ReactElement } from "react";
import { OverviewTile } from "#/routes/_authenticated/operations/_components/overview-tile.tsx";
import { StatList } from "#/routes/_authenticated/operations/_components/stat-list.tsx";
import { ToneBadge } from "#/routes/_authenticated/operations/_components/tone-badge.tsx";
import { TruncatedText } from "#/routes/_authenticated/operations/_components/truncated-text.tsx";
import {
	useDeliveryStats,
	useOpportunityStats,
	useSourceSummary,
	useSubscriptionStats,
} from "#/routes/_authenticated/operations/_hooks/use-overview.ts";
import {
	deliveryStatList,
	opportunityStatList,
	sourceStatList,
	subscriptionStatList,
} from "#/routes/_authenticated/operations/_utils/overview-stats.ts";
import { sourceHealthLabel } from "#/routes/_authenticated/operations/_utils/source-labels.ts";
import { sourceHealthTone } from "#/routes/_authenticated/operations/_utils/tone.ts";

export const SourcesTile: FC = (): ReactElement => {
	const summary = useSourceSummary();

	return (
		<OverviewTile
			title={M.TILE_SOURCES}
			icon={Database}
			to="/operations/sources"
		>
			<StatList stats={sourceStatList(summary)} className="sm:grid-cols-4" />
			<div className="flex flex-col gap-2">
				<h3 className="text-sm font-medium">{M.LAST_FAILURES}</h3>
				{A.isEmpty(summary.attention) ? (
					<p className="text-sm text-muted-foreground">{M.NO_FAILURES}</p>
				) : (
					<ul className="flex flex-col gap-2">
						{A.map(summary.attention, (source) => (
							<li key={source.id} className="flex flex-wrap items-center gap-2">
								<ToneBadge
									tone={sourceHealthTone(source.health)}
									label={sourceHealthLabel(source.health)}
								/>
								<Link
									to="/operations/sources/$sourceId"
									params={{ sourceId: source.id }}
									className="text-sm font-medium hover:underline"
								>
									{source.name}
								</Link>
								<TruncatedText text={source.lastError} />
							</li>
						))}
					</ul>
				)}
			</div>
		</OverviewTile>
	);
};

export const OpportunitiesTile: FC = (): ReactElement => {
	const stats = useOpportunityStats();

	return (
		<OverviewTile
			title={M.TILE_OPPORTUNITIES}
			icon={ShieldCheck}
			to="/operations/review"
		>
			<StatList stats={opportunityStatList(stats)} className="sm:grid-cols-3" />
		</OverviewTile>
	);
};

export const DeliveryTile: FC = (): ReactElement => {
	const stats = useDeliveryStats();

	return (
		<OverviewTile
			title={M.TILE_DELIVERY}
			icon={MailCheck}
			to="/operations/deliveries"
		>
			<StatList stats={deliveryStatList(stats)} className="sm:grid-cols-3" />
		</OverviewTile>
	);
};

export const SubscriptionsTile: FC = (): ReactElement => {
	const stats = useSubscriptionStats();

	return (
		<OverviewTile
			title={M.TILE_SUBSCRIPTIONS}
			icon={CreditCard}
			to="/operations/plans"
		>
			<StatList
				stats={subscriptionStatList(stats)}
				className="sm:grid-cols-3"
			/>
		</OverviewTile>
	);
};
