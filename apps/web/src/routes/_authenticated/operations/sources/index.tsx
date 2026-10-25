import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { checkRoutePermissions } from "#/libs/auth/route-guard.ts";
import { PageHeader } from "#/routes/_authenticated/operations/_components/page-header.tsx";
import {
	sourceListOptions,
	useSourceList,
} from "#/routes/_authenticated/operations/_hooks/use-source-queries.ts";
import { SourceTable } from "#/routes/_authenticated/operations/sources/_components/source-table.tsx";
import { ListPageSkeleton } from "#/routes/_components/list-page-skeleton.tsx";

const SourcesPage: FC = (): ReactElement => {
	const { data } = useSourceList();

	return (
		<div className="flex flex-col gap-6">
			<PageHeader
				title={OPERATIONS_UI_MESSAGE.SOURCES_TITLE}
				description={OPERATIONS_UI_MESSAGE.SOURCES_DESCRIPTION}
			/>
			<SourceTable sources={data.items} />
		</div>
	);
};

const SourcesPending: FC = (): ReactElement => <ListPageSkeleton columns={8} />;

export const Route = createFileRoute("/_authenticated/operations/sources/")({
	beforeLoad: checkRoutePermissions({ permissions: [PERMISSION.SOURCE_READ] }),
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(sourceListOptions()),
	component: SourcesPage,
	pendingComponent: SourcesPending,
});
