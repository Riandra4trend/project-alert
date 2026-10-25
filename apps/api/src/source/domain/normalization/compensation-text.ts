import { A, D } from "@mobily/ts-belt";
import {
	COMPENSATION_PERIOD,
	CURRENCY,
	QUALITY_ISSUE,
	type TCompensationPeriod,
} from "@app/schemas";
import { match } from "ts-pattern";
import type { TCompensationDraft } from "#/opportunity/index.ts";
import {
	EMPTY_COMPENSATION,
	hasAmount,
	structuredCompensation,
	type TCompensationParse,
	withPlausibility,
} from "#/source/domain/normalization/compensation.ts";

const NUMBER = String.raw`(?<![\d.,])(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d{1,2})?)\s*([km])?(?![\d%a-z]|\s*%)`;
const RANGE_JOIN = String.raw`\s*(?:-|\u2013|\u2014|to)\s*(?:[a-z]{1,3}\$|[a-z]{3}\s|[$\u20ac\u00a3\u20b9])?\s*`;
const AMOUNT_RANGE = new RegExp(`${NUMBER}(?:${RANGE_JOIN}${NUMBER})?`, "i");
const THOUSANDS_GROUP = /^\d{1,3}(?:[.,]\d{3})+$/;
const GROUP_SEPARATOR = /[.,]/g;
const DECIMAL_COMMA = ",";
const DECIMAL_POINT = ".";
const EMPTY = "";
const THOUSAND = 1_000;
const MILLION = 1_000_000;
const SUFFIX_K = "k";
const SUFFIX_M = "m";

const CURRENCY_CODE_WORD = new RegExp(
	`\\b(${A.join(D.values(CURRENCY), "|")})\\b`,
	"i",
);

const CURRENCY_SYMBOLS: readonly (readonly [RegExp, string])[] = [
	[/\bUS\$/i, CURRENCY.USD],
	[/\b(?:C|CA|CAD)\$/i, CURRENCY.CAD],
	[/\b(?:A|AU|AUD)\$/i, CURRENCY.AUD],
	[/\bNZ\$/i, CURRENCY.NZD],
	[/\bS\$/i, CURRENCY.SGD],
	[/\bR\$/i, CURRENCY.BRL],
	[/\u20ac/, CURRENCY.EUR],
	[/\u00a3/, CURRENCY.GBP],
	[/\u20b9/, CURRENCY.INR],
];

const PERIOD_PATTERNS: readonly (readonly [RegExp, TCompensationPeriod])[] = [
	[
		/(\/|\bper\b|\ban?\b)\s*(hour|hr|h)\b|\bhourly\b|\bhr\b/i,
		COMPENSATION_PERIOD.HOUR,
	],
	[/(\/|\bper\b|\ba\b)\s*day\b|\bdaily\b/i, COMPENSATION_PERIOD.DAY],
	[/(\/|\bper\b|\ba\b)\s*(week|wk)\b|\bweekly\b/i, COMPENSATION_PERIOD.WEEK],
	[/(\/|\bper\b|\ba\b)\s*(month|mo)\b|\bmonthly\b/i, COMPENSATION_PERIOD.MONTH],
	[
		/(\/|\bper\b|\ba\b)\s*(year|yr|annum)\b|\bannual(ly)?\b|\byearly\b|\bp\.?a\.?(?![a-z])|\bbase\b/i,
		COMPENSATION_PERIOD.YEAR,
	],
	[
		/\bper\s*(task|project|job|gig|article|video)\b|\bfixed(\s*price)?\b|\bone-?time\b/i,
		COMPENSATION_PERIOD.PROJECT,
	],
];

const detectCurrency = (text: string): string | null => {
	const code = CURRENCY_CODE_WORD.exec(text)?.[1];
	const symbol = A.find(CURRENCY_SYMBOLS, ([pattern]): boolean =>
		pattern.test(text),
	);
	return code !== undefined ? code.toUpperCase() : (symbol?.[1] ?? null);
};

const detectPeriod = (text: string): TCompensationPeriod =>
	A.find(PERIOD_PATTERNS, ([pattern]): boolean => pattern.test(text))?.[1] ??
	COMPENSATION_PERIOD.UNKNOWN;

const numberOf = (digits: string): number =>
	THOUSANDS_GROUP.test(digits)
		? Number(digits.replace(GROUP_SEPARATOR, EMPTY))
		: Number(digits.replace(DECIMAL_COMMA, DECIMAL_POINT));

const scaleOf = (suffix: string | undefined): number =>
	match(suffix?.toLowerCase())
		.with(SUFFIX_K, (): number => THOUSAND)
		.with(SUFFIX_M, (): number => MILLION)
		.otherwise((): number => 1);

const amountsFromHit = (
	hit: RegExpExecArray,
	text: string,
): TCompensationDraft => {
	const secondScale = scaleOf(hit[4]);
	const first = numberOf(hit[1] ?? EMPTY);
	const firstScale =
		hit[2] === undefined && hit[3] !== undefined && first < THOUSAND
			? secondScale
			: scaleOf(hit[2]);
	const min = Math.round(first * firstScale);
	const max =
		hit[3] === undefined ? min : Math.round(numberOf(hit[3]) * secondScale);
	return {
		min,
		max,
		currency: detectCurrency(text),
		period: detectPeriod(text),
		text,
	};
};

const amountsOf = (text: string): TCompensationDraft | null => {
	const hit = AMOUNT_RANGE.exec(text);
	return hit === null ? null : amountsFromHit(hit, text);
};

export const parseCompensationText = (
	raw: string | null | undefined,
): TCompensationParse => {
	const text = raw?.trim() ?? EMPTY;
	const parsed = text.length === 0 ? null : amountsOf(text);
	return match({ empty: text.length === 0, parsed })
		.with(
			{ empty: true },
			(): TCompensationParse => ({
				compensation: EMPTY_COMPENSATION,
				issues: [],
			}),
		)
		.with(
			{ parsed: null },
			(): TCompensationParse => ({
				compensation: { ...EMPTY_COMPENSATION, text },
				issues: [QUALITY_ISSUE.COMPENSATION_UNPARSED],
			}),
		)
		.otherwise(
			(): TCompensationParse => withPlausibility(parsed ?? EMPTY_COMPENSATION),
		);
};

export const resolveCompensation = (
	structured: TCompensationDraft,
): TCompensationParse =>
	hasAmount(structured)
		? structuredCompensation(structured)
		: parseCompensationText(structured.text);
