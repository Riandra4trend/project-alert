import type {
	TSource,
	TSourceRunList,
	TSourceRunListInput,
} from "@app/schemas";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import {
	sourceGetOptions,
	sourceRunsOptions,
} from "#/routes/_authenticated/operations/_hooks/use-source-queries.ts";

const detailRouteApi = getRouteApi(
	"/_authenticated/operations/sources/$sourceId",
);

const RECENT_RUNS = 10;

export const recentRunsInput = (sourceId: string): TSourceRunListInput => ({
	sourceId,
	page: 1,
	pageSize: RECENT_RUNS,
});

export const useSourceDetail = (): TSource => {
	const { sourceId } = detailRouteApi.useParams();
	return useSuspenseQuery(sourceGetOptions(sourceId)).data;
};

export const useSourceRecentRuns = (sourceId: string): TSourceRunList =>
	useSuspenseQuery(sourceRunsOptions(recentRunsInput(sourceId))).data;
