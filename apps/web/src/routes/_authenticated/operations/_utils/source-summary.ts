import { SOURCE_HEALTH, SOURCE_STATUS, type TSource } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match } from "ts-pattern";

export const ATTENTION_LIMIT = 5;

export type TSourceSummary = {
	healthy: number;
	degraded: number;
	failing: number;
	paused: number;
	attention: readonly TSource[];
};

export const isSourcePaused = (source: TSource): boolean =>
	!source.enabled || source.status !== SOURCE_STATUS.ACTIVE;

const healthRank = (source: TSource): number =>
	match(source.health)
		.with(SOURCE_HEALTH.FAILING, () => 0)
		.with(SOURCE_HEALTH.DEGRADED, () => 1)
		.with(SOURCE_HEALTH.IDLE, () => 2)
		.with(SOURCE_HEALTH.HEALTHY, () => 3)
		.exhaustive();

const compareSources = (left: TSource, right: TSource): number =>
	healthRank(left) - healthRank(right) ||
	right.consecutiveFailures - left.consecutiveFailures ||
	left.name.localeCompare(right.name);

export const sortFailingFirst = (
	sources: readonly TSource[],
): readonly TSource[] => A.sort(sources, compareSources);

const countActive = (
	sources: readonly TSource[],
	health: TSource["health"],
): number =>
	A.length(
		A.filter(
			sources,
			(source) => !isSourcePaused(source) && source.health === health,
		),
	);

const needsAttention = (source: TSource): boolean =>
	source.lastError !== null &&
	(source.health === SOURCE_HEALTH.FAILING ||
		source.health === SOURCE_HEALTH.DEGRADED);

export const summarizeSources = (
	sources: readonly TSource[],
): TSourceSummary => ({
	healthy: countActive(sources, SOURCE_HEALTH.HEALTHY),
	degraded: countActive(sources, SOURCE_HEALTH.DEGRADED),
	failing: countActive(sources, SOURCE_HEALTH.FAILING),
	paused: A.length(A.filter(sources, isSourcePaused)),
	attention: A.take(
		sortFailingFirst(A.filter(sources, needsAttention)),
		ATTENTION_LIMIT,
	),
});
