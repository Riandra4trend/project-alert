import {
	EMPLOYMENT_TYPE,
	PRICING_MODEL,
	type TEmploymentType,
	type TPricingModel,
	type TVisaSponsorship,
	VISA_SPONSORSHIP,
} from "@app/schemas";
import {
	boolean,
	doublePrecision,
	index,
	integer,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";
import { opportunity } from "./opportunity.ts";

export const opportunityJob = pgTable(
	"opportunity_job",
	{
		opportunityId: uuid("opportunity_id")
			.primaryKey()
			.references(() => opportunity.id, { onDelete: "cascade" }),
		employmentType: text("employment_type")
			.$type<TEmploymentType>()
			.notNull()
			.default(EMPLOYMENT_TYPE.UNKNOWN),
		salaryAnnualMin: doublePrecision("salary_annual_min"),
		salaryAnnualMax: doublePrecision("salary_annual_max"),
		visaSponsorship: text("visa_sponsorship")
			.$type<TVisaSponsorship>()
			.notNull()
			.default(VISA_SPONSORSHIP.UNKNOWN),
		qualifications: text("qualifications"),
		workAuthorization: text("work_authorization"),
	},
	(table) => [
		index("opportunity_job_employment_type_idx").on(table.employmentType),
	],
);

export const opportunityProject = pgTable(
	"opportunity_project",
	{
		opportunityId: uuid("opportunity_id")
			.primaryKey()
			.references(() => opportunity.id, { onDelete: "cascade" }),
		pricingModel: text("pricing_model")
			.$type<TPricingModel>()
			.notNull()
			.default(PRICING_MODEL.UNKNOWN),
		budgetMin: doublePrecision("budget_min"),
		budgetMax: doublePrecision("budget_max"),
		hourlyRateMin: doublePrecision("hourly_rate_min"),
		hourlyRateMax: doublePrecision("hourly_rate_max"),
		estimatedDuration: text("estimated_duration"),
		workload: text("workload"),
		deliverables: text("deliverables"),
		clientCountry: text("client_country"),
		clientRating: doublePrecision("client_rating"),
		clientVerified: boolean("client_verified"),
		proposalDeadline: timestamp("proposal_deadline", { withTimezone: true }),
		engagementType: text("engagement_type"),
		bidCount: integer("bid_count"),
	},
	(table) => [
		index("opportunity_project_pricing_model_idx").on(table.pricingModel),
	],
);
