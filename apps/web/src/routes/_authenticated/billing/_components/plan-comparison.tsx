import { BILLING_UI_MESSAGE } from "@app/messages";
import type { TPlan, TSubscriptionSummary } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import { comparablePlans } from "#/libs/subscription/plan-actions.ts";
import { EmptyState } from "#/routes/_authenticated/_components/empty-state.tsx";
import { PlanCard } from "#/routes/_authenticated/billing/_components/plan-card.tsx";
import type { TBillingActions } from "#/routes/_authenticated/billing/_hooks/use-billing-actions.ts";

type TPlanComparisonProps = {
	plans: readonly TPlan[];
	summary: TSubscriptionSummary;
	actions: TBillingActions;
};

export const PlanComparison: FC<TPlanComparisonProps> = (
	props,
): ReactElement => {
	const plans = comparablePlans(props.plans);

	return match(A.isEmpty(plans))
		.with(true, () => <EmptyState message={BILLING_UI_MESSAGE.NO_PLANS} />)
		.otherwise(() => (
			<ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				{A.map(plans, (plan) => (
					<li key={plan.code}>
						<PlanCard
							plan={plan}
							summary={props.summary}
							actions={props.actions}
						/>
					</li>
				))}
			</ul>
		));
};
