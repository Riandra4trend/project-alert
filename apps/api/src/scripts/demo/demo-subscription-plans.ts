import {
	BILLING_EVENT_TYPE,
	PLAN_CODE,
	SUBSCRIPTION_EVENT_TYPE,
	SUBSCRIPTION_STATUS,
} from "@app/schemas";
import { match } from "ts-pattern";
import {
	DEMO_PLAN_STATE,
	type TDemoPlanState,
} from "#/scripts/demo/demo-persona-kit.ts";
import {
	activated,
	DEMO_DAY_OFFSET,
	dayOffset,
	eventOf,
	paidPlanOf,
	paidRow,
	type TDemoSubscriptionPlan,
	trialRow,
	trialStarted,
} from "#/scripts/demo/demo-subscription-parts.ts";
import { SUBSCRIPTION_CAUSE } from "#/subscription/domain/subscription.ts";

const DAY_OFFSET = DEMO_DAY_OFFSET;

export const demoSubscriptionPlanOf = (
	state: TDemoPlanState,
	reference: string,
	now: Date,
): TDemoSubscriptionPlan => {
	const at = (days: number): Date => dayOffset(now, days);
	return match(state)
		.with(
			DEMO_PLAN_STATE.FREE,
			(): TDemoSubscriptionPlan => ({ row: null, events: [] }),
		)
		.with(
			DEMO_PLAN_STATE.PRO_ACTIVE,
			(): TDemoSubscriptionPlan =>
				paidPlanOf(
					PLAN_CODE.PRO,
					reference,
					at(DAY_OFFSET.PRO_START),
					at(DAY_OFFSET.PRO_END),
				),
		)
		.with(
			DEMO_PLAN_STATE.ANNUAL_ACTIVE,
			(): TDemoSubscriptionPlan =>
				paidPlanOf(
					PLAN_CODE.PRO_ANNUAL,
					reference,
					at(DAY_OFFSET.ANNUAL_START),
					at(DAY_OFFSET.ANNUAL_END),
				),
		)
		.with(
			DEMO_PLAN_STATE.TRIALING,
			(): TDemoSubscriptionPlan => ({
				row: trialRow(at(DAY_OFFSET.TRIAL_START), at(DAY_OFFSET.TRIAL_END)),
				events: [trialStarted(at(DAY_OFFSET.TRIAL_START))],
			}),
		)
		.with(
			DEMO_PLAN_STATE.CANCELED,
			(): TDemoSubscriptionPlan => ({
				row: {
					...paidRow(
						PLAN_CODE.PRO,
						reference,
						at(DAY_OFFSET.CANCELED_START),
						at(DAY_OFFSET.CANCELED_END),
					),
					status: SUBSCRIPTION_STATUS.CANCELED,
					cancelAtPeriodEnd: true,
					canceledAt: at(DAY_OFFSET.CANCELED_AT),
				},
				events: [
					activated(at(DAY_OFFSET.CANCELED_START)),
					eventOf(
						SUBSCRIPTION_EVENT_TYPE.CANCELED,
						SUBSCRIPTION_STATUS.ACTIVE,
						SUBSCRIPTION_STATUS.CANCELED,
						SUBSCRIPTION_CAUSE.USER,
						at(DAY_OFFSET.CANCELED_AT),
						null,
					),
				],
			}),
		)
		.with(
			DEMO_PLAN_STATE.PAST_DUE,
			(): TDemoSubscriptionPlan => ({
				row: {
					...paidRow(
						PLAN_CODE.PRO,
						reference,
						at(DAY_OFFSET.PAST_DUE_START),
						at(DAY_OFFSET.PAST_DUE_END),
					),
					status: SUBSCRIPTION_STATUS.PAST_DUE,
				},
				events: [
					activated(at(DAY_OFFSET.PAST_DUE_START)),
					eventOf(
						SUBSCRIPTION_EVENT_TYPE.PAYMENT_FAILED,
						SUBSCRIPTION_STATUS.ACTIVE,
						SUBSCRIPTION_STATUS.PAST_DUE,
						SUBSCRIPTION_CAUSE.BILLING,
						at(DAY_OFFSET.PAST_DUE_END),
						BILLING_EVENT_TYPE.PAYMENT_FAILED,
					),
				],
			}),
		)
		.with(
			DEMO_PLAN_STATE.EXPIRED,
			(): TDemoSubscriptionPlan => ({
				row: {
					...trialRow(at(DAY_OFFSET.EXPIRED_START), at(DAY_OFFSET.EXPIRED_AT)),
					status: SUBSCRIPTION_STATUS.EXPIRED,
					endedAt: at(DAY_OFFSET.EXPIRED_AT),
				},
				events: [
					trialStarted(at(DAY_OFFSET.EXPIRED_START)),
					eventOf(
						SUBSCRIPTION_EVENT_TYPE.EXPIRED,
						SUBSCRIPTION_STATUS.TRIALING,
						SUBSCRIPTION_STATUS.EXPIRED,
						SUBSCRIPTION_CAUSE.SCHEDULER,
						at(DAY_OFFSET.EXPIRED_AT),
						null,
					),
				],
			}),
		)
		.exhaustive();
};
