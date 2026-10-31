import { CardSkeleton } from "@app/components/skeleton/card-grid-skeleton";
import { BILLING_UI_MESSAGE } from "@app/messages";
import type { FC, ReactElement } from "react";
import { match, P } from "ts-pattern";
import type {
	TPlansQuery,
	TSummaryQuery,
} from "#/routes/_authenticated/billing/_hooks/use-subscription.ts";
import { CurrentPlanCard } from "#/routes/_authenticated/billing/_components/current-plan-card.tsx";
import { InlineError } from "#/routes/_authenticated/billing/_components/inline-error.tsx";
import { PlanComparison } from "#/routes/_authenticated/billing/_components/plan-comparison.tsx";
import type { TBillingActions } from "#/routes/_authenticated/billing/_hooks/use-billing-actions.ts";

type TCurrentPlanSectionProps = {
	summary: TSummaryQuery;
	now: Date;
	actions: TBillingActions;
};

type TPlansSectionProps = {
	plans: TPlansQuery;
	summary: TSummaryQuery;
	actions: TBillingActions;
};

export const CurrentPlanSection: FC<TCurrentPlanSectionProps> = (
	props,
): ReactElement =>
	match(props.summary)
		.with({ isSuccess: true }, (query) => (
			<CurrentPlanCard
				summary={query.data}
				now={props.now}
				actions={props.actions}
			/>
		))
		.with({ isError: true }, (query) => (
			<InlineError
				message={BILLING_UI_MESSAGE.LOAD_ERROR}
				retryLabel={BILLING_UI_MESSAGE.RETRY}
				onRetry={(): void => void query.refetch()}
			/>
		))
		.otherwise(() => <CardSkeleton className="h-72" />);

export const PlansSection: FC<TPlansSectionProps> = (props): ReactElement =>
	match({ plans: props.plans, summary: props.summary })
		.with(
			{ plans: { isSuccess: true }, summary: { isSuccess: true } },
			(queries) => (
				<PlanComparison
					plans={queries.plans.data.items}
					summary={queries.summary.data}
					actions={props.actions}
				/>
			),
		)
		.with(
			P.union({ plans: { isError: true } }, { summary: { isError: true } }),
			() => (
				<InlineError
					message={BILLING_UI_MESSAGE.LOAD_ERROR}
					retryLabel={BILLING_UI_MESSAGE.RETRY}
					onRetry={(): void => {
						void props.plans.refetch();
						void props.summary.refetch();
					}}
				/>
			),
		)
		.otherwise(() => <CardSkeleton className="h-96" />);
