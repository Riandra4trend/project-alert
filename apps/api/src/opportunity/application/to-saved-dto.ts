import type { TSavedOpportunity, TSavedSearch } from "@app/schemas";
import { toOpportunitySummary } from "#/opportunity/application/to-opportunity-dto.ts";
import type {
	TSavedRow,
	TSavedSearchRow,
} from "#/opportunity/domain/opportunity-saved.ts";

export const toSavedOpportunity = (
	row: TSavedRow,
	now: Date,
): TSavedOpportunity => ({
	opportunity: toOpportunitySummary(row.opportunity, now),
	note: row.note,
	savedAt: row.savedAt.toISOString(),
});

export const toSavedSearch = (row: TSavedSearchRow): TSavedSearch => ({
	id: row.id,
	name: row.name,
	filters: row.filters,
	createdAt: row.createdAt.toISOString(),
	updatedAt: row.updatedAt.toISOString(),
});
