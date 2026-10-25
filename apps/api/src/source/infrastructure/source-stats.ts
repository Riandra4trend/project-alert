import { A } from "@mobily/ts-belt";
import type { TRunStatus } from "@app/schemas";
import type { TSourceRow, TSourceWithStats } from "#/source/domain/source.ts";

export type TRunStatusRow = {
	sourceId: string;
	status: TRunStatus;
};

export type TOpportunityCountRow = {
	sourceId: string;
	value: number;
};

export const sourceStatsAssemble = (
	sources: readonly TSourceRow[],
	runs: readonly TRunStatusRow[],
	counts: readonly TOpportunityCountRow[],
): readonly TSourceWithStats[] => {
	const statuses = A.reduce(
		runs,
		new Map<string, TRunStatus[]>(),
		(found, run): Map<string, TRunStatus[]> => {
			found.set(run.sourceId, [...(found.get(run.sourceId) ?? []), run.status]);
			return found;
		},
	);
	const totals = new Map<string, number>(
		A.map(counts, (row): [string, number] => [row.sourceId, Number(row.value)]),
	);

	return A.map(
		sources,
		(row): TSourceWithStats => ({
			source: row,
			stats: {
				recentStatuses: statuses.get(row.id) ?? [],
				opportunityCount: totals.get(row.id) ?? 0,
			},
		}),
	);
};
