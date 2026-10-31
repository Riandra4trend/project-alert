import type { TPricingModel } from "@app/schemas";

export const DEMO_DURATION = {
	UNDER_MONTH: "Less than 1 month",
	ONE_TO_THREE: "1 to 3 months",
	THREE_TO_SIX: "3 to 6 months",
	ONGOING: "Ongoing",
} as const;

export const DEMO_WORKLOAD = {
	LIGHT: "Less than 10 hours a week",
	PART_TIME: "About 20 hours a week",
	FULL_TIME: "30 or more hours a week",
} as const;

export const DEMO_ENGAGEMENT = {
	ONE_TIME: "One-time project",
	ONGOING: "Ongoing work",
} as const;

export const DEMO_FREELANCE_LABEL = "Freelance";

export type TDemoBrief = {
	title: string;
	skills: readonly string[];
	goal: string;
	scope: readonly string[];
	pricing: TPricingModel;
	budget: readonly [number, number];
	duration: string;
	workload: string;
};
