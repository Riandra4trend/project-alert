import {
	COMPENSATION_PERIOD,
	CURRENCY,
	EMPLOYMENT_TYPE,
	OPPORTUNITY_SORT,
	opportunityListInputSchema,
	REGION,
	type TOpportunityListInput,
} from "@app/schemas";
import type { SQL } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import { opportunityOrderOf } from "#/opportunity/infrastructure/opportunity-list-order.ts";
import {
	listingLockedWhere,
	listingUnlockedWhere,
	opportunityFilterWhere,
	opportunityVisibleWhere,
} from "#/opportunity/infrastructure/opportunity-list-where.ts";
import { regionsContaining } from "#/opportunity/infrastructure/opportunity-location-where.ts";

const NOW = new Date("2026-10-25T12:00:00.000Z");
const CUTOFF = new Date("2026-10-24T12:00:00.000Z");
const dialect = new PgDialect();

const render = (
	where: SQL | undefined,
): { sql: string; params: unknown[] } | undefined =>
	where === undefined ? undefined : dialect.sqlToQuery(where);

const renderedFor = (
	patch: Partial<TOpportunityListInput>,
): { sql: string; params: unknown[] } | undefined =>
	render(
		opportunityFilterWhere(
			{ ...opportunityListInputSchema.parse({}), ...patch },
			NOW,
		),
	);

describe("opportunityFilterWhere", () => {
	it("adds no condition when no filter is given", (): void => {
		expect(renderedFor({})).toBeUndefined();
	});

	it("searches the generated vector with a websearch query", (): void => {
		const rendered = renderedFor({ search: "rust remote" });

		expect(rendered?.sql).toContain('"search_vector" @@ websearch_to_tsquery(');
		expect(rendered?.params).toEqual(["english", "rust remote"]);
	});

	it("overlaps skills and filters the job block", (): void => {
		const rendered = renderedFor({
			skills: ["rust", "go"],
			employmentType: EMPLOYMENT_TYPE.CONTRACT,
		});

		expect(rendered?.sql).toContain('"skills" &&');
		expect(rendered?.sql).toContain('"employment_type" =');
	});

	it("matches a country through eligibility, location, worldwide scope or its regions", (): void => {
		const rendered = renderedFor({ country: "DE" });

		expect(rendered?.sql).toContain('"eligible_countries" @>');
		expect(rendered?.sql).toContain('"countries" @>');
		expect(rendered?.sql).toContain('"eligibility_scope" =');
		expect(rendered?.sql).toContain('"eligible_regions" &&');
		expect(regionsContaining("DE")).toContain(REGION.EUROPE);
		expect(regionsContaining("DE")).not.toContain(REGION.ASIA);
	});

	it("compares compensation only in the requested currency", (): void => {
		const rendered = renderedFor({
			minCompensation: 90_000,
			currency: CURRENCY.USD,
		});

		expect(rendered?.sql).toContain('"compensation_currency" =');
		expect(rendered?.sql).toContain(
			'coalesce("opportunity"."compensation_max", "opportunity"."compensation_min") >=',
		);
		expect(rendered?.params).toEqual([CURRENCY.USD, 90_000]);
		expect(renderedFor({ minCompensation: 90_000 })).toBeUndefined();
	});

	it("uses the annual salary for yearly job compensation", (): void => {
		const rendered = renderedFor({
			minCompensation: 90_000,
			currency: CURRENCY.EUR,
			compensationPeriod: COMPENSATION_PERIOD.YEAR,
		});

		expect(rendered?.sql).toContain(
			'coalesce("opportunity_job"."salary_annual_max", "opportunity_job"."salary_annual_min") >=',
		);
	});

	it("bounds posting age and deadlines relative to now", (): void => {
		const posted = renderedFor({ postedWithinDays: 7 });
		const deadline = renderedFor({ deadlineWithinDays: 3 });

		expect(posted?.sql).toContain(
			'coalesce("opportunity"."published_at", "opportunity"."first_seen_at") >=',
		);
		expect(posted?.params).toEqual([new Date("2026-10-18T12:00:00.000Z")]);
		expect(deadline?.sql).toContain('"application_deadline" >=');
		expect(deadline?.sql).toContain('"proposal_deadline" <=');
	});
});

describe("visibility and delay window", () => {
	it("excludes hidden, duplicate, closed and expired rows", (): void => {
		const rendered = render(opportunityVisibleWhere);

		expect(rendered?.sql).toContain('"hidden_at" is null');
		expect(rendered?.sql).toContain('"duplicate_of_id" is null');
		expect(rendered?.sql).toContain('"status" not in');
	});

	it("splits rows around the cutoff for listing and the hidden count", (): void => {
		expect(render(listingUnlockedWhere(CUTOFF))?.sql).toContain(
			'"first_seen_at" <=',
		);
		expect(render(listingLockedWhere(CUTOFF))?.sql).toContain(
			'"first_seen_at" >',
		);
		expect(render(listingUnlockedWhere(null))?.sql).toBe("true");
		expect(render(listingLockedWhere(null))?.sql).toBe("false");
	});
});

describe("opportunityOrderOf", () => {
	const inputOf = (
		patch: Partial<TOpportunityListInput>,
	): TOpportunityListInput => ({
		...opportunityListInputSchema.parse({}),
		...patch,
	});

	it("ranks by relevance only when searching", (): void => {
		const ranked = opportunityOrderOf(
			inputOf({ sortBy: OPPORTUNITY_SORT.RELEVANCE, search: "go" }),
		);
		const fallback = opportunityOrderOf(
			inputOf({ sortBy: OPPORTUNITY_SORT.RELEVANCE }),
		);

		expect(render(ranked[0])?.sql).toContain("ts_rank(");
		expect(render(fallback[0])?.sql).toContain(
			'coalesce("opportunity"."published_at", "opportunity"."first_seen_at") desc',
		);
	});

	it("puts missing compensation last", (): void => {
		const order = opportunityOrderOf(
			inputOf({ sortBy: OPPORTUNITY_SORT.COMPENSATION }),
		);

		expect(render(order[0])?.sql).toContain("desc nulls last");
	});
});
