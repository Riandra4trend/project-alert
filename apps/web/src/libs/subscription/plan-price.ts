import { BILLING_UI_MESSAGE } from "@app/messages";
import type { TBillingInterval, TPlan } from "@app/schemas";
import { match } from "ts-pattern";

const LOCALE = "en-US";
const CURRENCY_STYLE = "currency";
const CENTS_PER_UNIT = 100;
const NO_FRACTION = 0;
const CENT_FRACTION = 2;

export const intervalLabel = (interval: TBillingInterval): string =>
	BILLING_UI_MESSAGE.INTERVAL_LABEL[interval];

export const formatPriceCents = (
	priceCents: number,
	currency: string,
): string => {
	const digits =
		priceCents % CENTS_PER_UNIT === 0 ? NO_FRACTION : CENT_FRACTION;
	return new Intl.NumberFormat(LOCALE, {
		style: CURRENCY_STYLE,
		currency,
		minimumFractionDigits: digits,
		maximumFractionDigits: digits,
	}).format(priceCents / CENTS_PER_UNIT);
};

export const formatPlanPrice = (plan: TPlan): string =>
	match(plan.priceCents)
		.with(0, (): string => BILLING_UI_MESSAGE.PRICE_FREE)
		.otherwise((cents): string => {
			const amount = formatPriceCents(cents, plan.currency);
			const interval = intervalLabel(plan.interval);
			return interval === "" ? amount : `${amount} ${interval}`;
		});

export const trialOfferLabel = (trialDays: number): string | null =>
	trialDays > 0
		? `${String(trialDays)}${BILLING_UI_MESSAGE.TRIAL_OFFER_SUFFIX}`
		: null;
