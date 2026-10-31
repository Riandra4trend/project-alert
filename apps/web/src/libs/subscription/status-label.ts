import { BILLING_UI_MESSAGE } from "@app/messages";
import { SUBSCRIPTION_STATUS, type TSubscriptionStatus } from "@app/schemas";
import { match, P } from "ts-pattern";

export const STATUS_TONE = {
	DEFAULT: "default",
	OUTLINE: "outline",
} as const;

export type TStatusTone = (typeof STATUS_TONE)[keyof typeof STATUS_TONE];

export const subscriptionStatusLabel = (
	status: TSubscriptionStatus | null,
): string =>
	match(status)
		.with(P.nullish, (): string => BILLING_UI_MESSAGE.STATUS_FREE)
		.otherwise((value): string => BILLING_UI_MESSAGE.STATUS_LABEL[value]);

export const subscriptionStatusTone = (
	status: TSubscriptionStatus | null,
): TStatusTone =>
	match(status)
		.with(
			P.union(SUBSCRIPTION_STATUS.ACTIVE, SUBSCRIPTION_STATUS.TRIALING),
			(): TStatusTone => STATUS_TONE.DEFAULT,
		)
		.otherwise((): TStatusTone => STATUS_TONE.OUTLINE);
