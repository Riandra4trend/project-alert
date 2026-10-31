import { CURRENCY, PRICING_MODEL } from "@app/schemas";
import {
	DEMO_DURATION,
	DEMO_WORKLOAD,
	type TDemoBrief,
} from "#/scripts/demo/demo-brief-kit.ts";
import type { TDemoClientPlace } from "#/scripts/demo/demo-client-places.ts";
import {
	DEMO_SOURCE_ID,
	type TDemoSourceId,
} from "#/scripts/demo/demo-constants.ts";
import {
	DEMO_EMPLOYMENT,
	DEMO_LEVEL,
	type TDemoLevel,
} from "#/scripts/demo/demo-job-terms.ts";
import {
	DEMO_REMOTE_PLACE,
	type TDemoPlace,
} from "#/scripts/demo/demo-places.ts";
import {
	DEMO_DUTY_GROUP,
	type TDemoRole,
} from "#/scripts/demo/demo-role-kit.ts";

export type TDemoArrivalJob = {
	sourceId: TDemoSourceId;
	role: TDemoRole;
	level: TDemoLevel;
	place: TDemoPlace;
};

export type TDemoArrivalProject = {
	sourceId: TDemoSourceId;
	brief: TDemoBrief;
};

const SENIOR_LEVEL = DEMO_LEVEL.SENIOR;
const MID_LEVEL = DEMO_LEVEL.MID;
const REMOTE_US = DEMO_REMOTE_PLACE.UNITED_STATES;
const REMOTE_NORTH_AMERICA = DEMO_REMOTE_PLACE.NORTH_AMERICA;
const REMOTE_WORLDWIDE = DEMO_REMOTE_PLACE.WORLDWIDE;
const REMOTE_EUROPE = DEMO_REMOTE_PLACE.EUROPE;

export const DEMO_ARRIVAL_EMPLOYMENT = DEMO_EMPLOYMENT.FULL_TIME;

export const DEMO_ARRIVAL_CLIENT_PLACE: TDemoClientPlace = {
	country: "US",
	location: "Remote",
	eligibility: "Worldwide",
	currency: CURRENCY.USD,
	pay: 1,
};

export const DEMO_ARRIVAL_JOBS: readonly TDemoArrivalJob[] = [
	{
		sourceId: DEMO_SOURCE_ID.CAREERS,
		role: {
			title: "Backend Engineer, Payments Platform",
			skills: ["TypeScript", "Node.js", "PostgreSQL", "AWS", "REST APIs"],
			focus: "scale the payment APIs that thousands of merchants rely on",
			group: DEMO_DUTY_GROUP.ENGINEERING,
			salaryThousands: [130, 160],
		},
		level: SENIOR_LEVEL,
		place: REMOTE_NORTH_AMERICA,
	},
	{
		sourceId: DEMO_SOURCE_ID.REMOTE,
		role: {
			title: "Platform Engineer, Kubernetes",
			skills: ["Kubernetes", "Terraform", "AWS", "CI/CD", "Docker"],
			focus: "run the internal developer platform on Kubernetes",
			group: DEMO_DUTY_GROUP.INFRASTRUCTURE,
			salaryThousands: [125, 155],
		},
		level: SENIOR_LEVEL,
		place: REMOTE_WORLDWIDE,
	},
	{
		sourceId: DEMO_SOURCE_ID.REMOTE,
		role: {
			title: "Product Designer, Design Systems",
			skills: ["Figma", "UX design", "UI design", "Product design"],
			focus: "own our design system and shape new product flows",
			group: DEMO_DUTY_GROUP.DESIGN,
			salaryThousands: [95, 125],
		},
		level: MID_LEVEL,
		place: REMOTE_EUROPE,
	},
	{
		sourceId: DEMO_SOURCE_ID.CAREERS,
		role: {
			title: "Growth Marketing Manager, Lifecycle",
			skills: [
				"Growth marketing",
				"Email marketing",
				"SEO",
				"Marketing analytics",
			],
			focus: "own lifecycle email and organic growth",
			group: DEMO_DUTY_GROUP.MARKETING,
			salaryThousands: [100, 130],
		},
		level: SENIOR_LEVEL,
		place: REMOTE_US,
	},
	{
		sourceId: DEMO_SOURCE_ID.CAREERS,
		role: {
			title: "Customer Support Specialist",
			skills: ["Customer support", "Customer success"],
			focus: "help customers by chat and email across time zones",
			group: DEMO_DUTY_GROUP.SUPPORT,
			salaryThousands: [45, 60],
		},
		level: MID_LEVEL,
		place: REMOTE_WORLDWIDE,
	},
];

export const DEMO_ARRIVAL_PROJECTS: readonly TDemoArrivalProject[] = [
	{
		sourceId: DEMO_SOURCE_ID.GIGS,
		brief: {
			title: "dbt models and Airflow jobs for a subscription business",
			skills: ["Python", "Apache Airflow", "dbt", "Snowflake", "SQL"],
			goal: "model subscription revenue data and schedule daily loads",
			scope: [
				"Staging and mart models for revenue and churn",
				"Airflow jobs with retries and alerts",
				"Short handover session and documentation",
			],
			pricing: PRICING_MODEL.HOURLY,
			budget: [60, 85],
			duration: DEMO_DURATION.ONE_TO_THREE,
			workload: DEMO_WORKLOAD.PART_TIME,
		},
	},
];
