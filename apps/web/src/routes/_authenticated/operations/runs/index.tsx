import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import { sourceRunListInputSchema } from "@app/schemas";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { checkRoutePermissions } from "#/libs/auth/route-guard.ts";
import { searchLenient } from "#/libs/table/search-lenient.ts";
import { PageHeader } from "#/routes/_authenticated/operations/_components/page-header.tsx";
import { RunTable } from "#/routes/_authenticated/operations/_components/run-table.tsx";
import {
	sourceListOptions,
	sourceRunsOptions,
} from "#/routes/_authenticated/operations/_hooks/use-source-queries.ts";
import { RunFilters } from "#/routes/_authenticated/operations/runs/_components/run-filters.tsx";
import {
	useRunList,
	useRunListChange,
} from "#/routes/_authenticated/operations/runs/_hooks/use-runs.ts";
import { ListPageSkeleton } from "#/routes/_components/list-page-skeleton.tsx";

const RunsPage: FC = (): ReactElement => {
	const list = useRunList();
	const onChange = useRunListChange();

	return (
		<div className="flex flex-col gap-6">
			<PageHeader title={M.RUNS_TITLE} description={M.RUNS_DESCRIPTION} />
			<RunTable list={list} onChange={onChange} toolbar={<RunFilters />} />
		</div>
	);
};

const RunsPending: FC = (): ReactElement => (
	<ListPageSkeleton toolbar pagination columns={8} />
);

const runSearchValidate = searchLenient(sourceRunListInputSchema);

export const Route = createFileRoute("/_authenticated/operations/runs/")({
	validateSearch: runSearchValidate,
	beforeLoad: checkRoutePermissions({ permissions: [PERMISSION.SOURCE_READ] }),
	loaderDeps: ({ search }) => ({ search }),
	loader: ({ context, deps }) =>
		Promise.all([
			context.queryClient.ensureQueryData(sourceRunsOptions(deps.search)),
			context.queryClient.ensureQueryData(sourceListOptions()),
		]),
	component: RunsPage,
	pendingComponent: RunsPending,
});
