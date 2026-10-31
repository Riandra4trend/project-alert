import { SOURCE_STATUS } from "@app/schemas";
import type { source } from "#/platform/db/tables/source.ts";
import type { TSourceCatalogEntry } from "#/source/domain/source-adapter.ts";

export type TSourceInsert = typeof source.$inferInsert;

export const sourceCatalogValues = (
	entry: TSourceCatalogEntry,
): TSourceInsert => ({
	id: entry.id,
	name: entry.name,
	category: entry.category,
	opportunityTypes: [...entry.opportunityTypes],
	websiteUrl: entry.websiteUrl,
	listingUrl: entry.listingUrl,
	termsUrl: entry.termsUrl,
	accessMethod: entry.accessMethod,
	adapter: entry.adapter,
	attribution: entry.attribution,
	enabled: entry.enabledByDefault,
	status: SOURCE_STATUS.ACTIVE,
	intervalMinutes: entry.intervalMinutes,
	maxPages: entry.maxPages,
	maxRecords: entry.maxRecords,
	concurrency: entry.concurrency,
	rateLimitPerMinute: entry.rateLimitPerMinute,
	timeoutMs: entry.timeoutMs,
	failureThreshold: entry.failureThreshold,
	config: { ...entry.settings },
});
