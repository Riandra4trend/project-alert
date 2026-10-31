import {
	SUBSCRIPTION_STATUS,
	type TPlan,
	type TSubscriptionSummary,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";

export const isPaidPlan = (plan: TPlan): boolean => plan.priceCents > 0;

export const isPaidSubscription = (summary: TSubscriptionSummary): boolean =>
	match(summary.status)
		.with(
			P.union(SUBSCRIPTION_STATUS.ACTIVE, SUBSCRIPTION_STATUS.PAST_DUE),
			(): boolean => true,
		)
		.otherwise((): boolean => false);

export const hasLiveSubscription = (summary: TSubscriptionSummary): boolean =>
	isPaidSubscription(summary) ||
	summary.status === SUBSCRIPTION_STATUS.TRIALING;

export const isCurrentPlan = (
	summary: TSubscriptionSummary,
	plan: TPlan,
): boolean => summary.planCode === plan.code;

export const canStartTrial = (
	summary: TSubscriptionSummary,
	plan: TPlan,
): boolean =>
	summary.trialAvailable &&
	plan.trialDays > 0 &&
	isPaidPlan(plan) &&
	!hasLiveSubscription(summary);

export const canUpgrade = (
	summary: TSubscriptionSummary,
	plan: TPlan,
): boolean =>
	plan.active &&
	isPaidPlan(plan) &&
	!(isCurrentPlan(summary, plan) && isPaidSubscription(summary));

export const canCancel = (summary: TSubscriptionSummary): boolean =>
	!summary.cancelAtPeriodEnd &&
	match(summary.status)
		.with(
			P.union(SUBSCRIPTION_STATUS.ACTIVE, SUBSCRIPTION_STATUS.TRIALING),
			(): boolean => true,
		)
		.otherwise((): boolean => false);

export const canResume = (summary: TSubscriptionSummary): boolean =>
	summary.cancelAtPeriodEnd &&
	match(summary.status)
		.with(P.union(P.nullish, SUBSCRIPTION_STATUS.EXPIRED), (): boolean => false)
		.otherwise((): boolean => true);

export const comparablePlans = (plans: readonly TPlan[]): readonly TPlan[] =>
	A.sortBy(
		A.filter(plans, (plan) => plan.active),
		(plan) => plan.sortOrder,
	);

export const trialPlanFor = (
	summary: TSubscriptionSummary,
	plans: readonly TPlan[],
): TPlan | null =>
	A.find(comparablePlans(plans), (plan) => canStartTrial(summary, plan)) ??
	null;
