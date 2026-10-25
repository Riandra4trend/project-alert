import { COMPENSATION_PERIOD, type TCompensationPeriod } from "@app/schemas";
import type { TCompensationDraft } from "#/opportunity/index.ts";

export type TAnnualSalary = {
	min: number | null;
	max: number | null;
};

const ANNUAL_FACTOR: Readonly<Record<TCompensationPeriod, number | null>> = {
	[COMPENSATION_PERIOD.HOUR]: 2080,
	[COMPENSATION_PERIOD.DAY]: 260,
	[COMPENSATION_PERIOD.WEEK]: 52,
	[COMPENSATION_PERIOD.MONTH]: 12,
	[COMPENSATION_PERIOD.YEAR]: 1,
	[COMPENSATION_PERIOD.PROJECT]: null,
	[COMPENSATION_PERIOD.UNKNOWN]: null,
};

export const annualizeSalary = (
	compensation: TCompensationDraft,
): TAnnualSalary => {
	const factor = ANNUAL_FACTOR[compensation.period];
	return factor === null
		? { min: null, max: null }
		: {
				min:
					compensation.min === null
						? null
						: Math.round(compensation.min * factor),
				max:
					compensation.max === null
						? null
						: Math.round(compensation.max * factor),
			};
};
