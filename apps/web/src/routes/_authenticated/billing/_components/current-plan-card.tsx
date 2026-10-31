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
import type { TSubscriptionSummary } from "@app/schemas";
import { Info } from "lucide-react";
import type { FC, ReactElement } from "react";
import { match, P } from "ts-pattern";
import {
	cancelNotice,
	dateOrNotSet,
	daysLeftLabel,
	trialDaysLeft,
} from "#/libs/subscription/period.ts";
import { canCancel, canResume } from "#/libs/subscription/plan-actions.ts";
import { EntitlementList } from "#/routes/_authenticated/billing/_components/entitlement-list.tsx";
import { SubscriptionStatusBadge } from "#/routes/_authenticated/billing/_components/subscription-status-badge.tsx";
import type { TBillingActions } from "#/routes/_authenticated/billing/_hooks/use-billing-actions.ts";

type TCurrentPlanCardProps = {
	summary: TSubscriptionSummary;
	now: Date;
	actions: TBillingActions;
};

const trialText = (summary: TSubscriptionSummary, now: Date): string | null =>
	match(trialDaysLeft(summary, now))
		.with(
			P.number,
			(days): string =>
				`${dateOrNotSet(summary.trialEndsAt)} (${daysLeftLabel(days)})`,
		)
		.otherwise((): null => null);

export const CurrentPlanCard: FC<TCurrentPlanCardProps> = (
	props,
): ReactElement => {
	const trial = trialText(props.summary, props.now);
	const notice = cancelNotice(props.summary);

	return (
		<Card>
			<CardHeader>
				<CardDescription>{BILLING_UI_MESSAGE.CURRENT_PLAN}</CardDescription>
				<CardTitle className="flex flex-wrap items-center gap-2 text-xl">
					{props.summary.planName}
					<SubscriptionStatusBadge status={props.summary.status} />
				</CardTitle>
			</CardHeader>
			<CardContent className="flex flex-col gap-6">
				<dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
					<dt className="text-muted-foreground">
						{BILLING_UI_MESSAGE.PERIOD_END}
					</dt>
					<dd>{dateOrNotSet(props.summary.currentPeriodEnd)}</dd>
					{trial !== null && (
						<>
							<dt className="text-muted-foreground">
								{BILLING_UI_MESSAGE.TRIAL_END}
							</dt>
							<dd>{trial}</dd>
						</>
					)}
				</dl>
				{notice !== null && (
					<p
						role="status"
						className="flex items-start gap-2 rounded-md border bg-muted/40 p-3 text-sm"
					>
						<Info aria-hidden className="mt-0.5 size-4 shrink-0" />
						{notice}
					</p>
				)}
				<section
					className="flex flex-col gap-3"
					aria-label={BILLING_UI_MESSAGE.ENTITLEMENTS}
				>
					<h2 className="text-sm font-medium">
						{BILLING_UI_MESSAGE.ENTITLEMENTS}
					</h2>
					<EntitlementList entitlements={props.summary.entitlements} />
				</section>
			</CardContent>
			{(canCancel(props.summary) || canResume(props.summary)) && (
				<CardFooter className="flex flex-wrap gap-2">
					{canResume(props.summary) && (
						<Button
							type="button"
							disabled={props.actions.busy}
							onClick={(): void => props.actions.resume()}
						>
							{BILLING_UI_MESSAGE.RESUME}
						</Button>
					)}
					{canCancel(props.summary) && (
						<Button
							type="button"
							variant="outline"
							disabled={props.actions.busy}
							onClick={(): void => props.actions.cancel.request(undefined)}
						>
							{BILLING_UI_MESSAGE.CANCEL}
						</Button>
					)}
				</CardFooter>
			)}
		</Card>
	);
};
