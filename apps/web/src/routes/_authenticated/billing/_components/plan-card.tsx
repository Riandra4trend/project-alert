import { Badge } from "@app/components/ui/badge";
import { Button } from "@app/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@app/components/ui/card";
import { BILLING_UI_MESSAGE } from "@app/messages";
import type { TPlan, TSubscriptionSummary } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { cn } from "@app/components/lib/utils";
import {
	canStartTrial,
	canUpgrade,
	isCurrentPlan,
} from "#/libs/subscription/plan-actions.ts";
import {
	formatPlanPrice,
	trialOfferLabel,
} from "#/libs/subscription/plan-price.ts";
import { EntitlementList } from "#/routes/_authenticated/billing/_components/entitlement-list.tsx";
import type { TBillingActions } from "#/routes/_authenticated/billing/_hooks/use-billing-actions.ts";

type TPlanCardProps = {
	plan: TPlan;
	summary: TSubscriptionSummary;
	actions: TBillingActions;
};

export const PlanCard: FC<TPlanCardProps> = (props): ReactElement => {
	const current = isCurrentPlan(props.summary, props.plan);
	const trial = trialOfferLabel(props.plan.trialDays);
	const showTrial = canStartTrial(props.summary, props.plan);
	const showUpgrade = canUpgrade(props.summary, props.plan);

	return (
		<Card className={cn("h-full", current && "border-primary")}>
			<CardHeader>
				<CardTitle className="flex flex-wrap items-center gap-2">
					<h3>{props.plan.name}</h3>
					{current && <Badge>{BILLING_UI_MESSAGE.CURRENT_PLAN_MARK}</Badge>}
				</CardTitle>
				<CardDescription>{props.plan.description}</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-1 flex-col gap-4">
				<div className="flex flex-col gap-1">
					<p className="text-2xl font-semibold tracking-tight">
						{formatPlanPrice(props.plan)}
					</p>
					{trial !== null && (
						<p className="text-sm text-muted-foreground">{trial}</p>
					)}
				</div>
				<EntitlementList entitlements={props.plan.entitlements} />
			</CardContent>
			{(showTrial || showUpgrade) && (
				<CardFooter className="flex flex-wrap gap-2">
					{showTrial && (
						<Button
							type="button"
							disabled={props.actions.busy}
							aria-label={`${BILLING_UI_MESSAGE.START_TRIAL}${BILLING_UI_MESSAGE.ACTION_SEPARATOR}${props.plan.name}`}
							onClick={(): void => props.actions.startTrial(props.plan)}
						>
							{BILLING_UI_MESSAGE.START_TRIAL}
						</Button>
					)}
					{showUpgrade && (
						<Button
							type="button"
							variant={showTrial ? "outline" : "default"}
							disabled={props.actions.busy}
							aria-label={`${BILLING_UI_MESSAGE.UPGRADE}${BILLING_UI_MESSAGE.ACTION_SEPARATOR}${props.plan.name}`}
							onClick={(): void => props.actions.upgrade(props.plan)}
						>
							{BILLING_UI_MESSAGE.UPGRADE}
						</Button>
					)}
				</CardFooter>
			)}
		</Card>
	);
};
