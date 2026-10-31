import { sourceRunSchema, type TSourceRun } from "@app/schemas";
import type { TSourceRunRow } from "#/source/domain/source-run.ts";

const isoOrNull = (value: Date | null): string | null =>
	value === null ? null : value.toISOString();

export const toSourceRunDto = (
	row: TSourceRunRow,
	sourceName: string,
): TSourceRun =>
	sourceRunSchema.parse({
		id: row.id,
		sourceId: row.sourceId,
		sourceName,
		trigger: row.trigger,
		status: row.status,
		startedAt: isoOrNull(row.startedAt),
		finishedAt: isoOrNull(row.finishedAt),
		durationMs: row.durationMs,
		pagesFetched: row.pagesFetched,
		requestsMade: row.requestsMade,
		itemsSeen: row.itemsSeen,
		itemsCreated: row.itemsCreated,
		itemsUpdated: row.itemsUpdated,
		itemsUnchanged: row.itemsUnchanged,
		itemsInvalid: row.itemsInvalid,
		errorKind: row.errorKind,
		errorMessage: row.errorMessage,
		createdAt: row.createdAt.toISOString(),
	});
