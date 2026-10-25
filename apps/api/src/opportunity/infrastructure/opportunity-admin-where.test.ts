import {
	opportunityAdminListInputSchema,
	OPPORTUNITY_STATUS,
	type TOpportunityAdminListInput,
} from "@app/schemas";
import { PgDialect } from "drizzle-orm/pg-core";
import { describe, expect, it } from "vitest";
import { opportunityAdminWhere } from "#/opportunity/infrastructure/opportunity-admin-where.ts";

const dialect = new PgDialect();

const renderedFor = (
	patch: Partial<TOpportunityAdminListInput>,
): string | undefined => {
	const where = opportunityAdminWhere({
		...opportunityAdminListInputSchema.parse({}),
		...patch,
	});
	return where === undefined ? undefined : dialect.sqlToQuery(where).sql;
};

describe("opportunityAdminWhere", () => {
	it("adds no condition by default, so hidden and duplicate rows are listed", (): void => {
		expect(renderedFor({})).toBeUndefined();
	});

	it("filters hidden state both ways and duplicates only", (): void => {
		expect(renderedFor({ hidden: true })).toContain('"hidden_at" is not null');
		expect(renderedFor({ hidden: false })).toContain('"hidden_at" is null');
		expect(renderedFor({ duplicatesOnly: true })).toContain(
			'"duplicate_of_id" is not null',
		);
	});

	it("searches title, organization and the source id", (): void => {
		const rendered = renderedFor({
			search: "acme",
			status: OPPORTUNITY_STATUS.ACTIVE,
		});

		expect(rendered).toContain('"title" ilike');
		expect(rendered).toContain('"organization_name" ilike');
		expect(rendered).toContain('"source_opportunity_id" =');
		expect(rendered).toContain('"status" =');
	});
});
