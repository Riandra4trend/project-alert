import { type TVisaSponsorship, VISA_SPONSORSHIP } from "@app/schemas";
import type { TWeighted } from "#/scripts/demo/demo-random.ts";

export type TDemoLevel = TWeighted & {
	prefix: string | null;
	pay: number;
	years: number;
};

export type TDemoEmployment = TWeighted & {
	label: string;
	hourly: boolean;
};

export const DEMO_LEVEL = {
	JUNIOR: { prefix: "Junior", pay: 0.72, years: 1, weight: 15 },
	MID: { prefix: null, pay: 1, years: 3, weight: 35 },
	SENIOR: { prefix: "Senior", pay: 1.25, years: 5, weight: 35 },
	LEAD: { prefix: "Lead", pay: 1.4, years: 8, weight: 15 },
} as const satisfies Record<string, TDemoLevel>;

export const DEMO_LEVELS: readonly TDemoLevel[] = [
	DEMO_LEVEL.JUNIOR,
	DEMO_LEVEL.MID,
	DEMO_LEVEL.SENIOR,
	DEMO_LEVEL.LEAD,
];

export const DEMO_EMPLOYMENT = {
	FULL_TIME: { label: "Full-time", hourly: false, weight: 80 },
	CONTRACT: { label: "Contract", hourly: true, weight: 12 },
	PART_TIME: { label: "Part-time", hourly: false, weight: 8 },
} as const satisfies Record<string, TDemoEmployment>;

export const DEMO_EMPLOYMENTS: readonly TDemoEmployment[] = [
	DEMO_EMPLOYMENT.FULL_TIME,
	DEMO_EMPLOYMENT.CONTRACT,
	DEMO_EMPLOYMENT.PART_TIME,
];

export const DEMO_PAY_KIND = {
	KNOWN: "known",
	MISSING: "missing",
	UNPARSED: "unparsed",
	IMPLAUSIBLE: "implausible",
} as const;

export type TDemoPayKind = (typeof DEMO_PAY_KIND)[keyof typeof DEMO_PAY_KIND];

export const DEMO_PAY_RULE = {
	THOUSAND: 1_000,
	HOURS_PER_YEAR: 2_080,
	SALARY_STEP: 1_000,
	HOURLY_STEP: 5,
	BUDGET_STEP: 50,
	IMPLAUSIBLE_MIN: 12,
	IMPLAUSIBLE_MAX: 15,
} as const;

export const DEMO_UNPARSED_PAY: readonly string[] = [
	"Competitive salary and equity",
	"Salary depends on experience",
	"Attractive package with a yearly bonus",
];

export const DEMO_QUALIFICATIONS: readonly string[] = [
	"A degree in a related field or equivalent practical experience",
	"Experience working in a remote, distributed team",
	"Comfortable owning work from idea to launch",
];

export const DEMO_VISA_OPTIONS: readonly TVisaSponsorship[] = [
	VISA_SPONSORSHIP.YES,
	VISA_SPONSORSHIP.NO,
	VISA_SPONSORSHIP.UNKNOWN,
	VISA_SPONSORSHIP.UNKNOWN,
];
