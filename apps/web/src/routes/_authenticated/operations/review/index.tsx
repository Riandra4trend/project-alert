import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import { opportunityAdminListInputSchema } from "@app/schemas";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { checkRoutePermissions } from "#/libs/auth/route-guard.ts";
import { searchLenient } from "#/libs/table/search-lenient.ts";
import { PageHeader } from "#/routes/_authenticated/operations/_components/page-header.tsx";
import { ReviewTable } from "#/routes/_authenticated/operations/review/_components/review-table.tsx";
import {
	reviewListOptions,
	useReviewList,
	useReviewListChange,
} from "#/routes/_authenticated/operations/review/_hooks/use-review.ts";
import { ListPageSkeleton } from "#/routes/_components/list-page-skeleton.tsx";

const ReviewPage: FC = (): ReactElement => {
	const list = useReviewList();
	const search = Route.useSearch();
	const onChange = useReviewListChange();

	return (
		<div className="flex flex-col gap-6">
			<PageHeader title={M.REVIEW_TITLE} description={M.REVIEW_DESCRIPTION} />
			<ReviewTable
				list={list}
				sortBy={search.sortBy}
				sortDir={search.sortDir}
				onChange={onChange}
			/>
		</div>
	);
};

const ReviewPending: FC = (): ReactElement => (
	<ListPageSkeleton toolbar pagination columns={8} />
);

const reviewSearchValidate = searchLenient(opportunityAdminListInputSchema);

export const Route = createFileRoute("/_authenticated/operations/review/")({
	validateSearch: reviewSearchValidate,
	beforeLoad: checkRoutePermissions({
		permissions: [PERMISSION.OPPORTUNITY_REVIEW],
	}),
	loaderDeps: ({ search }) => ({ search }),
	loader: ({ context, deps }) =>
		context.queryClient.ensureQueryData(reviewListOptions(deps.search)),
	component: ReviewPage,
	pendingComponent: ReviewPending,
});
