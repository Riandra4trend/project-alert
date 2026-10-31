import { A } from "@mobily/ts-belt";

export const DEMO_DISCLAIMER =
	"This is sample data generated for testing Project Alert locally. It is not a real opportunity.";

const COPY = {
	DUTIES: "What you will do",
	REQUIREMENTS: "What we are looking for",
	PAY: "Pay and benefits",
	ENGLISH: "Clear written English",
	SCOPE: "Scope:",
	ANONYMOUS_CLIENT: "Our team",
	PAY_UNKNOWN: "Pay is discussed during the interview process.",
	BULLET: "- ",
	LIST_JOIN: ", ",
	LIST_LAST: " and ",
	LINE: "\n",
	BLANK_LINE: "\n\n",
	EMPTY: "",
	ARTICLE_AN: "an",
	ARTICLE_A: "a",
} as const;

const VOWEL_START = /^[aeiou]/i;
const AMOUNT_LOCALE = "en-US";
const AMOUNT_FORMAT = new Intl.NumberFormat(AMOUNT_LOCALE);

export type TJobCopy = {
	organization: string;
	title: string;
	focus: string;
	duties: readonly string[];
	skills: readonly string[];
	years: number;
	payLine: string;
};

export type TProjectCopy = {
	client: string | null;
	goal: string;
	scope: readonly string[];
	skills: readonly string[];
	duration: string;
	workload: string;
	payLine: string;
};

const paragraphOf = (text: string): string => `<p>${text}</p>`;
const headingOf = (text: string): string => `<h3>${text}</h3>`;
const listOf = (items: readonly string[]): string =>
	`<ul>${A.join(
		A.map(items, (item): string => `<li>${item}</li>`),
		COPY.EMPTY,
	)}</ul>`;

export const amountOf = (value: number): string => AMOUNT_FORMAT.format(value);

export const phraseListOf = (items: readonly string[]): string =>
	items.length < 2
		? A.join(items, COPY.EMPTY)
		: `${A.join(A.take(items, items.length - 1), COPY.LIST_JOIN)}${COPY.LIST_LAST}${A.last(items) ?? COPY.EMPTY}`;

const articleOf = (word: string): string =>
	VOWEL_START.test(word) ? COPY.ARTICLE_AN : COPY.ARTICLE_A;

export const salaryLineOf = (
	currency: string,
	min: number,
	max: number,
): string =>
	`The salary range is ${currency} ${amountOf(min)} to ${amountOf(max)} a year, plus benefits.`;

export const rateLineOf = (
	currency: string,
	min: number,
	max: number,
): string =>
	`The rate is ${currency} ${amountOf(min)} to ${amountOf(max)} an hour.`;

export const budgetLineOf = (
	currency: string,
	min: number,
	max: number,
): string =>
	`Budget: ${currency} ${amountOf(min)} to ${amountOf(max)} for the project.`;

export const PAY_UNKNOWN_LINE = COPY.PAY_UNKNOWN;

export const jobDescriptionOf = (copy: TJobCopy): string =>
	A.join(
		[
			paragraphOf(
				`${copy.organization} is hiring ${articleOf(copy.title)} ${copy.title} to ${copy.focus}.`,
			),
			headingOf(COPY.DUTIES),
			listOf(copy.duties),
			headingOf(COPY.REQUIREMENTS),
			listOf([
				`Hands-on experience with ${phraseListOf(copy.skills)}`,
				`${copy.years} or more years in a similar role`,
				COPY.ENGLISH,
			]),
			headingOf(COPY.PAY),
			paragraphOf(copy.payLine),
			paragraphOf(DEMO_DISCLAIMER),
		],
		COPY.EMPTY,
	);

export const projectDescriptionOf = (copy: TProjectCopy): string =>
	A.join(
		[
			`${copy.client ?? COPY.ANONYMOUS_CLIENT} needs a freelancer to ${copy.goal}.`,
			A.join(
				[
					COPY.SCOPE,
					...A.map(copy.scope, (item): string => `${COPY.BULLET}${item}`),
				],
				COPY.LINE,
			),
			`Skills: ${phraseListOf(copy.skills)}.${COPY.LINE}Timeline: ${copy.duration}. Workload: ${copy.workload}.${COPY.LINE}${copy.payLine}`,
			DEMO_DISCLAIMER,
		],
		COPY.BLANK_LINE,
	);
