import {
	careerProfileUpdateInputSchema,
	notificationPreferenceUpdateInputSchema,
	opportunityFiltersSchema,
	PLAN_CODE,
} from "@app/schemas";
import { A, D } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import { DEMO_EMAIL_SUFFIX } from "#/scripts/demo/demo-constants.ts";
import { DEMO_PLAN_STATE } from "#/scripts/demo/demo-persona-kit.ts";
import { DEMO_PERSONAS } from "#/scripts/demo/demo-personas.ts";
import { PLAN_CATALOG } from "#/subscription/domain/plan-catalog.ts";

const FREE = PLAN_CATALOG[PLAN_CODE.FREE].entitlements;

describe("DEMO_PERSONAS", () => {
	it("passes the same validation as a profile and preferences saved in the app", (): void => {
		A.forEach(DEMO_PERSONAS, (persona): void => {
			expect(
				careerProfileUpdateInputSchema.safeParse(persona.profile).success,
			).toBe(true);
			expect(
				notificationPreferenceUpdateInputSchema.safeParse(persona.preference)
					.success,
			).toBe(true);
			A.forEach(persona.searches, (search): void => {
				expect(opportunityFiltersSchema.safeParse(search.filters).success).toBe(
					true,
				);
			});
		});
	});

	it("uses unique addresses on the demo domain that reset removes", (): void => {
		const emails = A.map(DEMO_PERSONAS, (persona) => persona.email);

		expect(A.uniq(emails)).toHaveLength(emails.length);
		expect(
			A.every(emails, (email): boolean => email.endsWith(DEMO_EMAIL_SUFFIX)),
		).toBe(true);
	});

	it("covers every subscription state", (): void => {
		expect(A.uniq(A.map(DEMO_PERSONAS, (persona) => persona.plan))).toEqual(
			expect.arrayContaining([...D.values(DEMO_PLAN_STATE)]),
		);
	});

	it("keeps the free persona within what the free plan allows", (): void => {
		const free = A.filter(
			DEMO_PERSONAS,
			(persona): boolean => persona.plan === DEMO_PLAN_STATE.FREE,
		);

		expect(free.length).toBeGreaterThan(0);
		A.forEach(free, (persona): void => {
			expect(persona.savedCount).toBeLessThanOrEqual(
				FREE.maxSavedOpportunities ?? persona.savedCount,
			);
			expect(persona.searches.length).toBeLessThanOrEqual(
				FREE.maxSavedSearches ?? persona.searches.length,
			);
		});
	});
});
