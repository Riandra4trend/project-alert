import { COMPENSATION_PERIOD } from "@app/schemas";
import { match, P } from "ts-pattern";
import type { TCompensationDraft } from "#/opportunity/index.ts";
import {
	PAY_UNKNOWN_LINE,
	rateLineOf,
	salaryLineOf,
} from "#/scripts/demo/demo-copy.ts";
import {
	DEMO_PAY_KIND,
	DEMO_PAY_RULE,
	type TDemoEmployment,
	type TDemoLevel,
	type TDemoPayKind,
} from "#/scripts/demo/demo-job-terms.ts";
import { roundTo } from "#/scripts/demo/demo-listing.ts";
import type { TDemoPlace } from "#/scripts/demo/demo-places.ts";
import type { TDemoRole } from "#/scripts/demo/demo-role-kit.ts";
import { EMPTY_COMPENSATION } from "#/source/domain/normalization/compensation.ts";

export type TDemoJobPayPick = {
	role: TDemoRole;
	level: TDemoLevel;
	place: TDemoPlace;
	employment: TDemoEmployment;
	payKind: TDemoPayKind;
	unparsedPay: string;
};

const SENTENCE_END = ".";

const hourlyOf = (annual: number): number =>
	roundTo(annual / DEMO_PAY_RULE.HOURS_PER_YEAR, DEMO_PAY_RULE.HOURLY_STEP);

const knownPayOf = (pick: TDemoJobPayPick): TCompensationDraft => {
	const factor = pick.level.pay * pick.place.pay * DEMO_PAY_RULE.THOUSAND;
	const [low, high] = pick.role.salaryThousands;
	return pick.employment.hourly
		? {
				min: hourlyOf(low * factor),
				max: hourlyOf(high * factor),
				currency: pick.place.currency,
				period: COMPENSATION_PERIOD.HOUR,
				text: null,
			}
		: {
				min: roundTo(low * factor, DEMO_PAY_RULE.SALARY_STEP),
				max: roundTo(high * factor, DEMO_PAY_RULE.SALARY_STEP),
				currency: pick.place.currency,
				period: COMPENSATION_PERIOD.YEAR,
				text: null,
			};
};

export const jobPayOf = (pick: TDemoJobPayPick): TCompensationDraft =>
	match(pick.payKind)
		.with(DEMO_PAY_KIND.KNOWN, (): TCompensationDraft => knownPayOf(pick))
		.with(DEMO_PAY_KIND.MISSING, (): TCompensationDraft => EMPTY_COMPENSATION)
		.with(
			DEMO_PAY_KIND.UNPARSED,
			(): TCompensationDraft => ({
				...EMPTY_COMPENSATION,
				text: pick.unparsedPay,
			}),
		)
		.with(
			DEMO_PAY_KIND.IMPLAUSIBLE,
			(): TCompensationDraft => ({
				min: DEMO_PAY_RULE.IMPLAUSIBLE_MIN,
				max: DEMO_PAY_RULE.IMPLAUSIBLE_MAX,
				currency: pick.place.currency,
				period: COMPENSATION_PERIOD.YEAR,
				text: null,
			}),
		)
		.exhaustive();

export const jobPayLineOf = (pay: TCompensationDraft): string =>
	match(pay)
		.with(
			{
				min: P.number,
				max: P.number,
				currency: P.string,
				period: COMPENSATION_PERIOD.HOUR,
			},
			(known): string => rateLineOf(known.currency, known.min, known.max),
		)
		.with(
			{ min: P.number, max: P.number, currency: P.string },
			(known): string => salaryLineOf(known.currency, known.min, known.max),
		)
		.with(
			{ text: P.string },
			(unparsed): string => `${unparsed.text}${SENTENCE_END}`,
		)
		.otherwise((): string => PAY_UNKNOWN_LINE);
