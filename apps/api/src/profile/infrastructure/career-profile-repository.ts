import type {
	TCareerProfileFields,
	TProfilePreferences,
	TProfileRequirements,
} from "@app/schemas";
import { eq } from "drizzle-orm";
import { Effect, Layer } from "effect";
import {
	CareerProfileRepo,
	type TCareerProfileRecord,
	type TCareerProfileRepo,
} from "#/profile/domain/career-profile.ts";
import { DbService } from "#/platform/db/db-service.ts";
import { careerProfile } from "#/platform/db/tables/career-profile.ts";
import { dbActive } from "#/platform/db/transaction.ts";
import { EDatabase } from "#/shared/errors.ts";

type TCareerProfileRow = typeof careerProfile.$inferSelect;
type TCareerProfileColumns = Omit<
	typeof careerProfile.$inferInsert,
	"userId" | "createdAt"
>;

const recordOf = (row: TCareerProfileRow): TCareerProfileRecord => ({
	userId: row.userId,
	headline: row.headline,
	summary: row.summary,
	skills: row.skills,
	seniority: row.seniority,
	yearsExperience: row.yearsExperience,
	opportunityTypes: row.opportunityTypes,
	matchThreshold: row.matchThreshold,
	requirements: {
		eligibleCountries:
			row.eligibleCountries as TProfileRequirements["eligibleCountries"],
		remoteOnly: row.remoteOnly,
		employmentTypes: row.employmentTypes,
		pricingModels: row.pricingModels,
		minAnnualSalary: row.minAnnualSalary,
		salaryCurrency:
			row.salaryCurrency as TProfileRequirements["salaryCurrency"],
		minProjectBudget: row.minProjectBudget,
		minHourlyRate: row.minHourlyRate,
		budgetCurrency:
			row.budgetCurrency as TProfileRequirements["budgetCurrency"],
		excludedKeywords: row.excludedKeywords,
	},
	preferences: {
		preferredCountries:
			row.preferredCountries as TProfilePreferences["preferredCountries"],
		preferredRegions:
			row.preferredRegions as TProfilePreferences["preferredRegions"],
		remotePreference: row.remotePreference,
		categories: row.categories as TProfilePreferences["categories"],
		industries: row.industries as TProfilePreferences["industries"],
		keywords: row.keywords,
	},
	updatedAt: row.updatedAt,
});

const columnsOf = (
	fields: TCareerProfileFields,
	updatedAt: Date,
): TCareerProfileColumns => ({
	headline: fields.headline,
	summary: fields.summary,
	skills: fields.skills,
	seniority: fields.seniority,
	yearsExperience: fields.yearsExperience,
	opportunityTypes: fields.opportunityTypes,
	matchThreshold: fields.matchThreshold,
	eligibleCountries: fields.requirements.eligibleCountries,
	remoteOnly: fields.requirements.remoteOnly,
	employmentTypes: fields.requirements.employmentTypes,
	pricingModels: fields.requirements.pricingModels,
	minAnnualSalary: fields.requirements.minAnnualSalary,
	salaryCurrency: fields.requirements.salaryCurrency,
	minProjectBudget: fields.requirements.minProjectBudget,
	minHourlyRate: fields.requirements.minHourlyRate,
	budgetCurrency: fields.requirements.budgetCurrency,
	excludedKeywords: fields.requirements.excludedKeywords,
	preferredCountries: fields.preferences.preferredCountries,
	preferredRegions: fields.preferences.preferredRegions,
	remotePreference: fields.preferences.remotePreference,
	categories: fields.preferences.categories,
	industries: fields.preferences.industries,
	keywords: fields.preferences.keywords,
	updatedAt,
});

export const careerProfileRepoLayer = Layer.effect(
	CareerProfileRepo,
	Effect.gen(function* () {
		const { db } = yield* DbService;

		const findByUserId: TCareerProfileRepo["findByUserId"] = (userId) =>
			Effect.tryPromise({
				try: async (): Promise<TCareerProfileRecord | null> => {
					const [row] = await dbActive(db)
						.select()
						.from(careerProfile)
						.where(eq(careerProfile.userId, userId))
						.limit(1);
					return row === undefined ? null : recordOf(row);
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		const upsert: TCareerProfileRepo["upsert"] = (fields, userId) =>
			Effect.tryPromise({
				try: async (): Promise<TCareerProfileRecord> => {
					const columns = columnsOf(fields, new Date());
					const [row] = await dbActive(db)
						.insert(careerProfile)
						.values({ ...columns, userId })
						.onConflictDoUpdate({ target: careerProfile.userId, set: columns })
						.returning();
					return recordOf(row as TCareerProfileRow);
				},
				catch: (cause) => new EDatabase({ cause }),
			});

		return CareerProfileRepo.of({ findByUserId, upsert });
	}),
);
