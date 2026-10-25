import { D } from "@mobily/ts-belt";
import {
	sourcePublicSchema,
	sourceSchema,
	type TSource,
	type TSourcePublic,
} from "@app/schemas";
import { match, P } from "ts-pattern";
import type { TSourceRow, TSourceWithStats } from "#/source/domain/source.ts";
import {
	CREDENTIAL_REQUIREMENT,
	type TSourceAdapter,
} from "#/source/domain/source-adapter.ts";
import type { TSourceAdapterRegistry } from "#/source/domain/source-adapter-registry.ts";
import { sourceHealthSummary } from "#/source/domain/source-health.ts";

const SECRET_SETTING = /token|secret|password|credential|api[-_]?key/i;

type TCredentialState = {
	credentialsRequired: boolean;
	credentialsConfigured: boolean;
};

const isoOrNull = (value: Date | null): string | null =>
	value === null ? null : value.toISOString();

const credentialState = (
	adapter: TSourceAdapter | null,
	registry: TSourceAdapterRegistry,
): TCredentialState =>
	match(adapter?.credential)
		.with(
			P.nullish,
			(): TCredentialState => ({
				credentialsRequired: false,
				credentialsConfigured: false,
			}),
		)
		.otherwise(
			(spec): TCredentialState => ({
				credentialsRequired:
					spec.requirement === CREDENTIAL_REQUIREMENT.REQUIRED,
				credentialsConfigured: registry.credentialOf(spec.key) !== null,
			}),
		);

export const toSourcePublicDto = (row: TSourceRow): TSourcePublic =>
	sourcePublicSchema.parse({
		id: row.id,
		name: row.name,
		category: row.category,
		opportunityTypes: row.opportunityTypes,
		websiteUrl: row.websiteUrl,
		attribution: row.attribution,
	});

export const toSourceDto = (
	entry: TSourceWithStats,
	registry: TSourceAdapterRegistry,
): TSource => {
	const row = entry.source;
	const summary = sourceHealthSummary(
		entry.stats.recentStatuses,
		row.consecutiveFailures,
	);

	return sourceSchema.parse({
		...toSourcePublicDto(row),
		listingUrl: row.listingUrl,
		accessMethod: row.accessMethod,
		adapter: row.adapter,
		termsUrl: row.termsUrl,
		enabled: row.enabled,
		status: row.status,
		health: summary.health,
		intervalMinutes: row.intervalMinutes,
		maxPages: row.maxPages,
		maxRecords: row.maxRecords,
		concurrency: row.concurrency,
		rateLimitPerMinute: row.rateLimitPerMinute,
		timeoutMs: row.timeoutMs,
		failureThreshold: row.failureThreshold,
		config: D.filterWithKey(
			row.config,
			(key): boolean => !SECRET_SETTING.test(String(key)),
		),
		...credentialState(registry.adapterOf(row.adapter), registry),
		consecutiveFailures: row.consecutiveFailures,
		lastRunAt: isoOrNull(row.lastRunAt),
		lastSuccessAt: isoOrNull(row.lastSuccessAt),
		lastError: row.lastError,
		nextRunAt: isoOrNull(row.nextRunAt),
		opportunityCount: entry.stats.opportunityCount,
		runs7d: summary.runs7d,
		successRate7d: summary.successRate7d,
		updatedAt: row.updatedAt.toISOString(),
	});
};
