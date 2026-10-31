import { Stagger, StaggerItem } from "@app/components/motion/stagger";
import { BILLING_UI_MESSAGE } from "@app/messages";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { ConfirmDialog } from "#/routes/_authenticated/_components/confirm-dialog.tsx";
import {
	CurrentPlanSection,
	PlansSection,
} from "#/routes/_authenticated/billing/_components/billing-sections.tsx";
import { useBillingActions } from "#/routes/_authenticated/billing/_hooks/use-billing-actions.ts";
import {
	useRenderNow,
	useSubscriptionPlans,
	useSubscriptionSummary,
} from "#/routes/_authenticated/billing/_hooks/use-subscription.ts";

const BillingPage: FC = (): ReactElement => {
	const summary = useSubscriptionSummary();
	const plans = useSubscriptionPlans();
	const actions = useBillingActions();
	const now = useRenderNow();

	return (
		<Stagger className="flex flex-col gap-6">
			<StaggerItem className="flex flex-col gap-1">
				<h1 className="text-xl font-semibold">{BILLING_UI_MESSAGE.TITLE}</h1>
				<p className="text-sm text-muted-foreground">
					{BILLING_UI_MESSAGE.DESCRIPTION}
				</p>
			</StaggerItem>
			<StaggerItem>
				<CurrentPlanSection summary={summary} now={now} actions={actions} />
			</StaggerItem>
			<StaggerItem>
				<section
					className="flex flex-col gap-4"
					aria-label={BILLING_UI_MESSAGE.COMPARE_PLANS}
				>
					<h2 className="text-lg font-semibold">
						{BILLING_UI_MESSAGE.COMPARE_PLANS}
					</h2>
					<PlansSection plans={plans} summary={summary} actions={actions} />
				</section>
			</StaggerItem>
			<ConfirmDialog
				open={actions.cancel.open}
				title={BILLING_UI_MESSAGE.CANCEL_CONFIRM_TITLE}
				description={BILLING_UI_MESSAGE.CANCEL_CONFIRM_DESCRIPTION}
				confirmLabel={BILLING_UI_MESSAGE.CANCEL_CONFIRM}
				destructive
				onOpenChange={actions.cancel.onOpenChange}
				onConfirm={actions.cancel.onConfirm}
			/>
		</Stagger>
	);
};

export const Route = createFileRoute("/_authenticated/billing/")({
	component: BillingPage,
});
