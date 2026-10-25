import { A } from "@mobily/ts-belt";
import { SENIORITY, type TSeniority } from "@app/schemas";

type TSeniorityRule = readonly [TSeniority, RegExp];

const SENIORITY_RULES: readonly TSeniorityRule[] = [
	[
		SENIORITY.INTERN,
		/\b(intern|internship|trainee|apprentice\w*|werkstudent\w*|praktik\w*|student)\b/i,
	],
	[
		SENIORITY.EXECUTIVE,
		/\b(chief|c-level|ceo|cto|cfo|coo|cmo|cpo|ciso|vp|svp|evp|vice president|director|head of|executive|president|founding partner)\b/i,
	],
	[SENIORITY.LEAD, /\b(lead|principal|staff|team lead|tech lead|manager)\b/i],
	[SENIORITY.SENIOR, /\b(senior|sr\.?|experienced|berufserfahren)\b/i],
	[SENIORITY.MID, /\b(mid|mid-level|midlevel|intermediate|medior)\b/i],
	[
		SENIORITY.JUNIOR,
		/\b(junior|jr\.?|entry[- ]level|graduate|berufseinsteiger\w*|associate)\b/i,
	],
];

const TITLE_RULES = A.filter(
	SENIORITY_RULES,
	([seniority]): boolean => seniority !== SENIORITY.LEAD,
);
const TITLE_LEAD = /\b(lead|principal|staff|team lead|tech lead)\b/i;

const seniorityIn = (
	rules: readonly TSeniorityRule[],
	text: string,
): TSeniority =>
	A.find(rules, ([, pattern]): boolean => pattern.test(text))?.[0] ??
	SENIORITY.UNKNOWN;

export const seniorityFromTitle = (title: string): TSeniority => {
	const found = seniorityIn(TITLE_RULES, title);
	return found === SENIORITY.UNKNOWN && TITLE_LEAD.test(title)
		? SENIORITY.LEAD
		: found;
};

export const resolveSeniority = (
	title: string,
	labels: readonly string[],
): TSeniority => {
	const fromTitle = seniorityFromTitle(title);
	const fromLabels = A.find(
		A.map(labels, (label): TSeniority => seniorityIn(SENIORITY_RULES, label)),
		(seniority): boolean => seniority !== SENIORITY.UNKNOWN,
	);
	return fromTitle === SENIORITY.UNKNOWN
		? (fromLabels ?? SENIORITY.UNKNOWN)
		: fromTitle;
};
