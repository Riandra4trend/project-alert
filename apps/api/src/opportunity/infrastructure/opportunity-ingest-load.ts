import { A } from "@mobily/ts-belt";
import { and, gte, inArray, isNull } from "drizzle-orm";
import {
	DUPLICATE_WINDOW_DAYS,
	sourceKeyOf,
	type TCanonicalCandidate,
	type TExistingOpportunity,
	type TFingerprintedDraft,
} from "#/opportunity/domain/opportunity-ingest-plan.ts";
import { daysBefore } from "#/opportunity/domain/opportunity-time.ts";
import type { TDb } from "#/platform/db/client.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";

export const existingLoad = async (
	db: TDb,
	items: readonly TFingerprintedDraft[],
): Promise<ReadonlyMap<string, TExistingOpportunity>> => {
	const rows = await db
		.select({
			id: opportunity.id,
			sourceId: opportunity.sourceId,
			sourceOpportunityId: opportunity.sourceOpportunityId,
			contentHash: opportunity.contentHash,
			status: opportunity.status,
		})
		.from(opportunity)
		.where(
			and(
				inArray(opportunity.sourceId, [
					...A.uniq(A.map(items, (item): string => item.draft.sourceId)),
				]),
				inArray(opportunity.sourceOpportunityId, [
					...A.map(items, (item): string => item.draft.sourceOpportunityId),
				]),
			),
		);
	return new Map(
		A.map(rows, (row): [string, TExistingOpportunity] => [
			sourceKeyOf(row.sourceId, row.sourceOpportunityId),
			row,
		]),
	);
};

export const candidatesLoad = async (
	db: TDb,
	dedupeKeys: readonly string[],
	seenAt: Date,
): Promise<readonly TCanonicalCandidate[]> =>
	A.isEmpty(dedupeKeys)
		? []
		: db
				.select({
					id: opportunity.id,
					sourceId: opportunity.sourceId,
					dedupeKey: opportunity.dedupeKey,
					firstSeenAt: opportunity.firstSeenAt,
				})
				.from(opportunity)
				.where(
					and(
						inArray(opportunity.dedupeKey, [...dedupeKeys]),
						isNull(opportunity.duplicateOfId),
						isNull(opportunity.hiddenAt),
						gte(
							opportunity.firstSeenAt,
							daysBefore(seenAt, DUPLICATE_WINDOW_DAYS),
						),
					),
				);
