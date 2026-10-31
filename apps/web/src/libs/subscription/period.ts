import { formatDate } from "@app/format";
import { BILLING_UI_MESSAGE } from "@app/messages";
import { SUBSCRIPTION_STATUS, type TSubscriptionSummary } from "@app/schemas";
import { match, P } from "ts-pattern";
import { daysUntil } from "#/libs/opportunity/relative-date.ts";

export const trialDaysLeft = (
	summary: TSubscriptionSummary,
	now: Date,
): number | null =>
	match(summary)
		.with(
			{ status: SUBSCRIPTION_STATUS.TRIALING, trialEndsAt: P.string },
			(trial): number => daysUntil(trial.trialEndsAt, now),
		)
		.otherwise((): null => null);

export const daysLeftLabel = (days: number): string =>
	`${String(days)} ${days === 1 ? BILLING_UI_MESSAGE.DAY_LEFT : BILLING_UI_MESSAGE.DAYS_LEFT}`;

export const dateOrNotSet = (value: string | null): string =>
	match(value)
		.with(P.string, (date): string => formatDate(date))
		.otherwise((): string => BILLING_UI_MESSAGE.NOT_SET);

export const cancelNotice = (summary: TSubscriptionSummary): string | null =>
	match(summary)
		.with({ cancelAtPeriodEnd: false }, (): null => null)
		.with(
			{ currentPeriodEnd: P.string },
			(canceling): string =>
				`${BILLING_UI_MESSAGE.CANCEL_NOTICE} ${formatDate(canceling.currentPeriodEnd)}.`,
		)
		.otherwise((): string => BILLING_UI_MESSAGE.CANCEL_NOTICE_UNDATED);
