import { Badge } from "@app/components/ui/badge";
import {
	DASHBOARD_MESSAGE,
	OPPORTUNITY_TYPE_PLURAL_LABEL,
} from "@app/messages";
import {
	OPPORTUNITY_TYPE,
	type TMatch,
	type TOpportunityType,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Link } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import { compensationLabel } from "#/libs/opportunity/compensation.ts";
import { organizationLabel } from "#/libs/opportunity/summary-labels.ts";
import { EmptyState } from "#/routes/_authenticated/_components/empty-state.tsx";
import {
	CardFailure,
	CardPending,
} from "#/routes/_authenticated/dashboard/_components/dashboard-card.tsx";
import { useRecentMatches } from "#/routes/_authenticated/dashboard/_hooks/use-dashboard.ts";

type TMatchColumnProps = {
	type: TOpportunityType;
};

type TMatchRowsProps = {
	type: TOpportunityType;
	matches: readonly TMatch[];
};

const emptyMessage = (type: TOpportunityType): string =>
	match(type)
		.with(OPPORTUNITY_TYPE.JOB, (): string => DASHBOARD_MESSAGE.NO_JOB_MATCHES)
		.with(
			OPPORTUNITY_TYPE.FREELANCE_PROJECT,
			(): string => DASHBOARD_MESSAGE.NO_PROJECT_MATCHES,
		)
		.exhaustive();

const MatchRows: FC<TMatchRowsProps> = (props): ReactElement =>
	match(A.isEmpty(props.matches))
		.with(true, () => <EmptyState message={emptyMessage(props.type)} />)
		.otherwise(() => (
			<ul className="flex flex-col divide-y">
				{A.map(props.matches, (item) => (
					<li key={item.id} className="flex flex-col gap-1 py-2">
						<div className="flex items-start justify-between gap-2">
							<Link
								to="/opportunities/$opportunityId"
								params={{ opportunityId: item.opportunity.id }}
								className="min-w-0 font-medium break-words hover:underline"
							>
								{item.opportunity.title}
							</Link>
							<Badge variant="outline" className="shrink-0 tabular-nums">
								{DASHBOARD_MESSAGE.SCORE} {item.score}
							</Badge>
						</div>
						<p className="text-xs text-muted-foreground break-words">
							{organizationLabel(item.opportunity.organizationName)}
						</p>
						<p className="text-xs text-muted-foreground break-words">
							{compensationLabel(item.opportunity.compensation)}
						</p>
					</li>
				))}
			</ul>
		));

export const MatchColumn: FC<TMatchColumnProps> = (props): ReactElement => {
	const query = useRecentMatches(props.type);

	return (
		<section
			className="flex min-w-0 flex-col gap-2"
			aria-label={OPPORTUNITY_TYPE_PLURAL_LABEL[props.type]}
		>
			<h3 className="text-sm font-semibold">
				{OPPORTUNITY_TYPE_PLURAL_LABEL[props.type]}
			</h3>
			{match(query)
				.with({ isSuccess: true }, (result) => (
					<MatchRows type={props.type} matches={result.data.items} />
				))
				.with({ isError: true }, (result) => (
					<CardFailure onRetry={(): void => void result.refetch()} />
				))
				.otherwise(() => (
					<CardPending />
				))}
		</section>
	);
};
