import {
	ALERT_FREQUENCY,
	OPPORTUNITY_CATEGORY,
	OPPORTUNITY_TYPE,
	REGION,
	REMOTE_TYPE,
	SENIORITY,
} from "@app/schemas";
import { PROFILE_DEFAULTS } from "#/profile/domain/profile-defaults.ts";
import {
	DEMO_NO_ALERTS,
	DEMO_PLAN_STATE,
	demoEmailOf,
	demoPreferenceOf,
	type TDemoPersona,
} from "#/scripts/demo/demo-persona-kit.ts";

export const DEMO_OTHER_PERSONAS: readonly TDemoPersona[] = [
	{
		key: "maya",
		name: "Maya Chen",
		email: demoEmailOf("maya.trial"),
		plan: DEMO_PLAN_STATE.TRIALING,
		preference: demoPreferenceOf(ALERT_FREQUENCY.DAILY, "Europe/Amsterdam"),
		profile: {
			...PROFILE_DEFAULTS,
			headline: "Product designer",
			summary:
				"Designs end-to-end product experiences, from research to polished screens and design systems.",
			skills: ["figma", "ux_design", "ui_design", "product_design", "research"],
			seniority: SENIORITY.MID,
			yearsExperience: 4,
			matchThreshold: 35,
			requirements: {
				...PROFILE_DEFAULTS.requirements,
				eligibleCountries: ["NL"],
			},
			preferences: {
				...PROFILE_DEFAULTS.preferences,
				preferredRegions: [REGION.EUROPE],
				remotePreference: REMOTE_TYPE.REMOTE,
				categories: [OPPORTUNITY_CATEGORY.DESIGN_CREATIVE],
				keywords: ["designer", "design system", "ux"],
			},
		},
		alerts: { sent: 5, failed: 0, pending: 4, skip: null },
		savedCount: 4,
		searches: [
			{
				name: "Design roles in Europe",
				filters: {
					category: OPPORTUNITY_CATEGORY.DESIGN_CREATIVE,
					region: REGION.EUROPE,
				},
			},
		],
		feedback: false,
	},
	{
		key: "jordan",
		name: "Jordan Blake",
		email: demoEmailOf("jordan.canceled"),
		plan: DEMO_PLAN_STATE.CANCELED,
		preference: demoPreferenceOf(ALERT_FREQUENCY.DAILY, "America/Chicago"),
		profile: {
			...PROFILE_DEFAULTS,
			headline: "Growth and content marketer",
			summary: "Grows B2B products through SEO, lifecycle email and content.",
			skills: [
				"growth_marketing",
				"seo",
				"content_marketing",
				"email_marketing",
				"marketing_analytics",
				"copywriting",
			],
			seniority: SENIORITY.SENIOR,
			yearsExperience: 6,
			matchThreshold: 35,
			requirements: {
				...PROFILE_DEFAULTS.requirements,
				eligibleCountries: ["US"],
			},
			preferences: {
				...PROFILE_DEFAULTS.preferences,
				remotePreference: REMOTE_TYPE.REMOTE,
				categories: [
					OPPORTUNITY_CATEGORY.MARKETING,
					OPPORTUNITY_CATEGORY.WRITING_CONTENT,
				],
				keywords: ["growth", "seo", "content"],
			},
		},
		alerts: { sent: 4, failed: 0, pending: 2, skip: null },
		savedCount: 3,
		searches: [
			{
				name: "Marketing jobs",
				filters: {
					type: OPPORTUNITY_TYPE.JOB,
					category: OPPORTUNITY_CATEGORY.MARKETING,
				},
			},
		],
		feedback: false,
	},
	{
		key: "leo",
		name: "Leo Martins",
		email: demoEmailOf("leo.expired"),
		plan: DEMO_PLAN_STATE.EXPIRED,
		preference: demoPreferenceOf(ALERT_FREQUENCY.DAILY, "America/Sao_Paulo"),
		profile: {
			...PROFILE_DEFAULTS,
			headline: "Data scientist",
			summary: "Builds forecasting and recommendation models in Python.",
			skills: ["python", "machine_learning", "statistics", "sql", "pandas"],
			seniority: SENIORITY.MID,
			yearsExperience: 4,
			matchThreshold: 40,
			preferences: {
				...PROFILE_DEFAULTS.preferences,
				categories: [OPPORTUNITY_CATEGORY.DATA_AI],
				keywords: ["data", "machine learning"],
			},
		},
		alerts: DEMO_NO_ALERTS,
		savedCount: 4,
		searches: [
			{ name: "Machine learning", filters: { skills: ["machine_learning"] } },
		],
		feedback: false,
	},
	{
		key: "nina",
		name: "Nina Kowalski",
		email: demoEmailOf("nina.free"),
		plan: DEMO_PLAN_STATE.FREE,
		preference: demoPreferenceOf(ALERT_FREQUENCY.DAILY, "Europe/Warsaw"),
		profile: {
			...PROFILE_DEFAULTS,
			headline: "Customer support specialist",
			summary:
				"Helps customers by chat and email and writes clear help centre articles.",
			skills: ["customer_support", "customer_success", "excel"],
			seniority: SENIORITY.JUNIOR,
			yearsExperience: 2,
			opportunityTypes: [OPPORTUNITY_TYPE.JOB],
			matchThreshold: 30,
			requirements: { ...PROFILE_DEFAULTS.requirements, remoteOnly: true },
			preferences: {
				...PROFILE_DEFAULTS.preferences,
				remotePreference: REMOTE_TYPE.REMOTE,
				categories: [OPPORTUNITY_CATEGORY.CUSTOMER_SUPPORT],
				keywords: ["support", "customer"],
			},
		},
		alerts: DEMO_NO_ALERTS,
		savedCount: 9,
		searches: [
			{
				name: "Remote support jobs",
				filters: {
					category: OPPORTUNITY_CATEGORY.CUSTOMER_SUPPORT,
					remote: REMOTE_TYPE.REMOTE,
				},
			},
		],
		feedback: false,
	},
];
