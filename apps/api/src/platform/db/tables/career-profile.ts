import {
	OPPORTUNITY_TYPE,
	PROFILE_LIMIT,
	type TEmploymentType,
	type TOpportunityType,
	type TPricingModel,
	type TRemoteType,
	type TSeniority,
} from "@app/schemas";
import { sql } from "drizzle-orm";
import {
	boolean,
	doublePrecision,
	index,
	integer,
	pgTable,
	text,
	timestamp,
} from "drizzle-orm/pg-core";
import { user } from "./auth.ts";

const EMPTY_TEXT_ARRAY = sql`'{}'::text[]`;
const BOTH_TYPES = sql.raw(
	`'{${OPPORTUNITY_TYPE.JOB},${OPPORTUNITY_TYPE.FREELANCE_PROJECT}}'::text[]`,
);

export const careerProfile = pgTable(
	"career_profile",
	{
		userId: text("user_id")
			.primaryKey()
			.references(() => user.id, { onDelete: "cascade" }),
		headline: text("headline"),
		summary: text("summary"),
		skills: text("skills").array().notNull().default(EMPTY_TEXT_ARRAY),
		seniority: text("seniority").$type<TSeniority>(),
		yearsExperience: integer("years_experience"),
		opportunityTypes: text("opportunity_types")
			.array()
			.$type<TOpportunityType[]>()
			.notNull()
			.default(BOTH_TYPES),
		matchThreshold: integer("match_threshold")
			.notNull()
			.default(PROFILE_LIMIT.THRESHOLD_DEFAULT),
		eligibleCountries: text("eligible_countries")
			.array()
			.notNull()
			.default(EMPTY_TEXT_ARRAY),
		remoteOnly: boolean("remote_only").notNull().default(false),
		employmentTypes: text("employment_types")
			.array()
			.$type<TEmploymentType[]>()
			.notNull()
			.default(EMPTY_TEXT_ARRAY),
		pricingModels: text("pricing_models")
			.array()
			.$type<TPricingModel[]>()
			.notNull()
			.default(EMPTY_TEXT_ARRAY),
		minAnnualSalary: doublePrecision("min_annual_salary"),
		salaryCurrency: text("salary_currency"),
		minProjectBudget: doublePrecision("min_project_budget"),
		minHourlyRate: doublePrecision("min_hourly_rate"),
		budgetCurrency: text("budget_currency"),
		excludedKeywords: text("excluded_keywords")
			.array()
			.notNull()
			.default(EMPTY_TEXT_ARRAY),
		preferredCountries: text("preferred_countries")
			.array()
			.notNull()
			.default(EMPTY_TEXT_ARRAY),
		preferredRegions: text("preferred_regions")
			.array()
			.notNull()
			.default(EMPTY_TEXT_ARRAY),
		remotePreference: text("remote_preference").$type<TRemoteType>(),
		categories: text("categories").array().notNull().default(EMPTY_TEXT_ARRAY),
		industries: text("industries").array().notNull().default(EMPTY_TEXT_ARRAY),
		keywords: text("keywords").array().notNull().default(EMPTY_TEXT_ARRAY),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [
		index("career_profile_skills_idx").using("gin", table.skills),
		index("career_profile_types_idx").using("gin", table.opportunityTypes),
	],
);
