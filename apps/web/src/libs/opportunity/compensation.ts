import {
	COMPENSATION_PERIOD_LABEL,
	OPPORTUNITY_UI_MESSAGE,
} from "@app/messages";
import type { TCompensation } from "@app/schemas";
import { match, P } from "ts-pattern";

const LOCALE = "en-US";
const RANGE_SEPARATOR = " - ";
const NUMBER_STYLE = { CURRENCY: "currency", DECIMAL: "decimal" } as const;

export const formatAmount = (amount: number, currency: string | null): string =>
	new Intl.NumberFormat(LOCALE, {
		style: currency === null ? NUMBER_STYLE.DECIMAL : NUMBER_STYLE.CURRENCY,
		currency: currency ?? undefined,
		minimumFractionDigits: 0,
		maximumFractionDigits: 2,
	}).format(amount);
export const formatAmountRange = (
	min: number | null,
	max: number | null,
	currency: string | null,
): string | null =>
	match({ min, max })
		.with({ min: P.nullish, max: P.nullish }, (): null => null)
		.with({ min: P.number, max: P.number }, (range): string =>
			range.min === range.max
				? formatAmount(range.min, currency)
				: `${formatAmount(range.min, currency)}${RANGE_SEPARATOR}${formatAmount(range.max, currency)}`,
		)
		.with(
			{ min: P.number },
			(range): string =>
				`${OPPORTUNITY_UI_MESSAGE.FROM} ${formatAmount(range.min, currency)}`,
		)
		.with(
			{ max: P.number },
			(range): string =>
				`${OPPORTUNITY_UI_MESSAGE.UP_TO} ${formatAmount(range.max, currency)}`,
		)
		.exhaustive();

const withPeriod = (amount: string, compensation: TCompensation): string => {
	const period = COMPENSATION_PERIOD_LABEL[compensation.period];
	return period === "" ? amount : `${amount} ${period}`;
};

const sourceText = (text: string | null): string | null =>
	match(text?.trim())
		.with(P.union(P.nullish, ""), (): null => null)
		.otherwise((trimmed): string => trimmed);

export const formatCompensation = (
	compensation: TCompensation,
): string | null =>
	match(
		formatAmountRange(
			compensation.min,
			compensation.max,
			compensation.currency,
		),
	)
		.with(P.nullish, (): string | null => sourceText(compensation.text))
		.otherwise((range): string => withPeriod(range, compensation));

export const compensationLabel = (compensation: TCompensation): string =>
	formatCompensation(compensation) ??
	OPPORTUNITY_UI_MESSAGE.COMPENSATION_UNKNOWN;
