import { A } from "@mobily/ts-belt";
import {
	EMPLOYMENT_TYPE,
	OPPORTUNITY_TYPE,
	type TEmploymentType,
	type TOpportunityType,
} from "@app/schemas";

type TEmploymentRule = readonly [TEmploymentType, RegExp];

const EMPLOYMENT_RULES: readonly TEmploymentRule[] = [
	[
		EMPLOYMENT_TYPE.INTERNSHIP,
		/\b(intern|internship|praktikum|werkstudent\w*|working student|trainee\w*|apprentice\w*|ausbildung)\b/i,
	],
	[EMPLOYMENT_TYPE.PART_TIME, /\b(part[- ]?time|teilzeit|minijob)\b/i],
	[
		EMPLOYMENT_TYPE.TEMPORARY,
		/\b(temporary|temp|seasonal|befristet\w*|interim)\b/i,
	],
	[
		EMPLOYMENT_TYPE.CONTRACT,
		/\b(contract|contractor|freelance|freelancer|freelancing|consultant)\b/i,
	],
	[
		EMPLOYMENT_TYPE.FULL_TIME,
		/\b(full[- ]?time|fulltime|vollzeit|permanent|unbefristet\w*|festanstellung)\b/i,
	],
];

const FREELANCE_LABEL = /\b(contractor|freelance|freelancer|freelancing)\b/i;

const employmentTypeOf = (label: string): TEmploymentType =>
	A.find(EMPLOYMENT_RULES, ([, pattern]): boolean =>
		pattern.test(label),
	)?.[0] ?? EMPLOYMENT_TYPE.UNKNOWN;

export const employmentTypeFrom = (
	labels: readonly string[],
): TEmploymentType =>
	A.find(
		A.map(labels, employmentTypeOf),
		(type): boolean => type !== EMPLOYMENT_TYPE.UNKNOWN,
	) ?? EMPLOYMENT_TYPE.UNKNOWN;

export const isFreelanceLabel = (label: string): boolean =>
	FREELANCE_LABEL.test(label);

export const classifyOpportunityType = (
	labels: readonly string[],
): TOpportunityType =>
	A.some(labels, isFreelanceLabel)
		? OPPORTUNITY_TYPE.FREELANCE_PROJECT
		: OPPORTUNITY_TYPE.JOB;
