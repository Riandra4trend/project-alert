import { FormSkeleton } from "@app/components/skeleton/form-skeleton";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import { A } from "@mobily/ts-belt";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { checkRoutePermissions } from "#/libs/auth/route-guard.ts";
import { EmptyState } from "#/routes/_authenticated/_components/empty-state.tsx";
import { PageHeader } from "#/routes/_authenticated/operations/_components/page-header.tsx";
import { PlanForm } from "#/routes/_authenticated/operations/plans/_components/plan-form.tsx";
import {
	planListOptions,
	usePlanList,
} from "#/routes/_authenticated/operations/plans/_hooks/use-plans.ts";
import { RouteSkeleton } from "#/routes/_components/route-skeleton.tsx";

const PlansPage: FC = (): ReactElement => {
	const plans = usePlanList();

	return (
		<div className="flex flex-col gap-6">
			<PageHeader title={M.PLANS_TITLE} description={M.PLANS_DESCRIPTION} />
			{A.isEmpty(plans.items) ? (
				<EmptyState message={M.PLANS_EMPTY} />
			) : (
				A.map(plans.items, (plan) => (
					<PlanForm key={`${plan.code}-${plan.name}`} plan={plan} />
				))
			)}
		</div>
	);
};

const PlansPending: FC = (): ReactElement => (
	<RouteSkeleton>
		<FormSkeleton fields={6} twoColumn />
	</RouteSkeleton>
);

export const Route = createFileRoute("/_authenticated/operations/plans/")({
	beforeLoad: checkRoutePermissions({
		permissions: [PERMISSION.PLAN_UPDATE, PERMISSION.SUBSCRIPTION_READ],
	}),
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(planListOptions()),
	component: PlansPage,
	pendingComponent: PlansPending,
});
