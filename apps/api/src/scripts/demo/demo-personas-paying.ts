import {
	ALERT_FREQUENCY,
	CURRENCY,
	NOTIFICATION_SKIP_REASON,
	OPPORTUNITY_CATEGORY,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
	REGION,
	REMOTE_TYPE,
	SENIORITY,
} from "@app/schemas";
import { PROFILE_DEFAULTS } from "#/profile/domain/profile-defaults.ts";
import {
	DEMO_PLAN_STATE,
	demoEmailOf,
	demoPreferenceOf,
	type TDemoPersona,
} from "#/scripts/demo/demo-persona-kit.ts";

export const DEMO_PAYING_PERSONAS: readonly TDemoPersona[] = [
	{
		key: "alex",
		name: "Alex Rivera",
		email: demoEmailOf("alex.pro"),
		plan: DEMO_PLAN_STATE.PRO_ACTIVE,
		preference: demoPreferenceOf(ALERT_FREQUENCY.INSTANT, "America/New_York"),
		profile: {
			...PROFILE_DEFAULTS,
			headline: "Senior backend engineer",
			summary:
				"Builds reliable APIs and data-heavy products with TypeScript, Node.js and PostgreSQL.",
			skills: ["typescript", "node_js", "postgresql", "aws", "react", "docker"],
			seniority: SENIORITY.SENIOR,
			yearsExperience: 7,
			matchThreshold: 45,
			requirements: {
				...PROFILE_DEFAULTS.requirements,
				eligibleCountries: ["US"],
				remoteOnly: true,
				minAnnualSalary: 110_000,
				salaryCurrency: CURRENCY.USD,
				excludedKeywords: ["gambling"],
			},
			preferences: {
				...PROFILE_DEFAULTS.preferences,
				preferredRegions: [REGION.NORTH_AMERICA],
				remotePreference: REMOTE_TYPE.REMOTE,
				categories: [OPPORTUNITY_CATEGORY.SOFTWARE_DEVELOPMENT],
				keywords: ["backend", "platform", "api"],
			},
		},
		alerts: {
			sent: 8,
			failed: 2,
			pending: 0,
			skip: NOTIFICATION_SKIP_REASON.STALE,
		},
		savedCount: 6,
		searches: [
			{
				name: "Remote TypeScript roles",
				filters: {
					type: OPPORTUNITY_TYPE.JOB,
					skills: ["typescript"],
					remote: REMOTE_TYPE.REMOTE,
				},
			},
			{
				name: "Senior backend in North America",
				filters: {
					search: "backend",
					region: REGION.NORTH_AMERICA,
					seniority: SENIORITY.SENIOR,
				},
			},
		],
		feedback: true,
	},
	{
		key: "sam",
		name: "Sam Okafor",
		email: demoEmailOf("sam.annual"),
		plan: DEMO_PLAN_STATE.ANNUAL_ACTIVE,
		preference: demoPreferenceOf(ALERT_FREQUENCY.WEEKLY, "Europe/Berlin"),
		profile: {
			...PROFILE_DEFAULTS,
			headline: "Freelance data engineer",
			summary:
				"Builds data pipelines, dbt models and dashboards for small teams on a freelance basis.",
			skills: ["python", "sql", "airflow", "dbt", "snowflake", "power_bi"],
			seniority: SENIORITY.SENIOR,
			yearsExperience: 9,
			opportunityTypes: [OPPORTUNITY_TYPE.FREELANCE_PROJECT],
			matchThreshold: 30,
			requirements: {
				...PROFILE_DEFAULTS.requirements,
				pricingModels: [PRICING_MODEL.HOURLY, PRICING_MODEL.FIXED],
				minHourlyRate: 40,
				budgetCurrency: CURRENCY.USD,
			},
			preferences: {
				...PROFILE_DEFAULTS.preferences,
				remotePreference: REMOTE_TYPE.REMOTE,
				categories: [OPPORTUNITY_CATEGORY.DATA_AI],
				keywords: ["pipeline", "analytics", "dbt", "reports"],
			},
		},
		alerts: { sent: 4, failed: 0, pending: 3, skip: null },
		savedCount: 5,
		searches: [
			{
				name: "Hourly data projects",
				filters: {
					type: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
					pricingModel: PRICING_MODEL.HOURLY,
					skills: ["python", "sql"],
				},
			},
		],
		feedback: false,
	},
	{
		key: "priya",
		name: "Priya Nair",
		email: demoEmailOf("priya.pastdue"),
		plan: DEMO_PLAN_STATE.PAST_DUE,
		preference: demoPreferenceOf(ALERT_FREQUENCY.INSTANT, "Europe/Lisbon"),
		profile: {
			...PROFILE_DEFAULTS,
			headline: "Site reliability and platform engineer",
			summary:
				"Runs Kubernetes platforms and automates cloud infrastructure with Terraform.",
			skills: ["kubernetes", "terraform", "aws", "docker", "ci_cd", "linux"],
			seniority: SENIORITY.SENIOR,
			yearsExperience: 8,
			matchThreshold: 40,
			requirements: {
				...PROFILE_DEFAULTS.requirements,
				eligibleCountries: ["PT"],
				remoteOnly: true,
			},
			preferences: {
				...PROFILE_DEFAULTS.preferences,
				preferredRegions: [REGION.EUROPE],
				remotePreference: REMOTE_TYPE.REMOTE,
				categories: [OPPORTUNITY_CATEGORY.DEVOPS_CLOUD],
				keywords: ["platform", "reliability", "infrastructure"],
			},
		},
		alerts: {
			sent: 4,
			failed: 0,
			pending: 0,
			skip: NOTIFICATION_SKIP_REASON.OPPORTUNITY_UNAVAILABLE,
		},
		savedCount: 2,
		searches: [],
		feedback: false,
	},
];
