import { CardSkeleton } from "@app/components/skeleton/card-grid-skeleton";
import { PageHeaderSkeleton } from "@app/components/skeleton/page-header-skeleton";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import { OpportunityDetailView } from "#/routes/_authenticated/opportunities/_components/opportunity-detail.tsx";
import {
	DetailFailed,
	DetailLocked,
	DetailMissing,
} from "#/routes/_authenticated/opportunities/_components/detail-unavailable.tsx";
import {
	DETAIL_STATE,
	useOpportunityDetail,
} from "#/routes/_authenticated/opportunities/_hooks/use-opportunity-detail.ts";
import { RouteSkeleton } from "#/routes/_components/route-skeleton.tsx";

const OpportunityDetailPending: FC = (): ReactElement => (
	<RouteSkeleton>
		<PageHeaderSkeleton />
		<CardSkeleton className="h-64" />
		<CardSkeleton className="h-40" />
	</RouteSkeleton>
);

const OpportunityDetailPage: FC = (): ReactElement => {
	const state = useOpportunityDetail();

	return match(state)
		.with({ kind: DETAIL_STATE.PENDING }, () => <OpportunityDetailPending />)
		.with({ kind: DETAIL_STATE.LOCKED }, () => <DetailLocked />)
		.with({ kind: DETAIL_STATE.MISSING }, () => <DetailMissing />)
		.with({ kind: DETAIL_STATE.FAILED }, (failed) => (
			<DetailFailed onRetry={failed.retry} />
		))
		.with({ kind: DETAIL_STATE.READY }, (ready) => (
			<OpportunityDetailView detail={ready.detail} />
		))
		.exhaustive();
};

export const Route = createFileRoute(
	"/_authenticated/opportunities/$opportunityId",
)({
	component: OpportunityDetailPage,
});
