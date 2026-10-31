import type { TOpportunityDetail } from "@app/schemas";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { match, P } from "ts-pattern";
import {
	isMissing,
	isPlanForbidden,
} from "#/libs/opportunity/access-notice.ts";
import { orpc } from "#/libs/orpc/client.ts";

const detailRouteApi = getRouteApi(
	"/_authenticated/opportunities/$opportunityId",
);

export const DETAIL_STATE = {
	PENDING: "pending",
	LOCKED: "locked",
	MISSING: "missing",
	FAILED: "failed",
	READY: "ready",
} as const;

export type TDetailState =
	| { kind: typeof DETAIL_STATE.PENDING }
	| { kind: typeof DETAIL_STATE.LOCKED }
	| { kind: typeof DETAIL_STATE.MISSING }
	| { kind: typeof DETAIL_STATE.FAILED; retry: () => void }
	| { kind: typeof DETAIL_STATE.READY; detail: TOpportunityDetail };

export const useOpportunityDetail = (): TDetailState => {
	const { opportunityId } = detailRouteApi.useParams();
	const query = useQuery(
		orpc.opportunity.get.queryOptions({ input: { id: opportunityId } }),
	);

	return match(query)
		.with(
			{ data: P.nonNullable },
			(ready): TDetailState => ({
				kind: DETAIL_STATE.READY,
				detail: ready.data,
			}),
		)
		.with(
			{ error: P.when(isPlanForbidden) },
			(): TDetailState => ({
				kind: DETAIL_STATE.LOCKED,
			}),
		)
		.with(
			{ error: P.when(isMissing) },
			(): TDetailState => ({
				kind: DETAIL_STATE.MISSING,
			}),
		)
		.with(
			{ error: P.nonNullable },
			(failed): TDetailState => ({
				kind: DETAIL_STATE.FAILED,
				retry: (): void => void failed.refetch(),
			}),
		)
		.otherwise((): TDetailState => ({ kind: DETAIL_STATE.PENDING }));
};
