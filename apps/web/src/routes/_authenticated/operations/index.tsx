import { Guard } from "@app/components/guard/guard";
import { CardGridSkeleton } from "@app/components/skeleton/card-grid-skeleton";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { checkRoutePermissions } from "#/libs/auth/route-guard.ts";
import {
	DeliveryTile,
	OpportunitiesTile,
	SourcesTile,
	SubscriptionsTile,
} from "#/routes/_authenticated/operations/_components/overview-tiles.tsx";
import { PageHeader } from "#/routes/_authenticated/operations/_components/page-header.tsx";
import {
	prefetchOverview,
	TILE_PERMISSION,
} from "#/routes/_authenticated/operations/_hooks/use-overview.ts";
import { RouteSkeleton } from "#/routes/_components/route-skeleton.tsx";

const OperationsPage: FC = (): ReactElement => (
	<div className="flex flex-col gap-6">
		<PageHeader title={M.TITLE} description={M.OVERVIEW_DESCRIPTION} />
		<div className="grid gap-6 lg:grid-cols-2">
			<Guard permissions={[TILE_PERMISSION.SOURCES]}>
				<SourcesTile />
			</Guard>
			<Guard permissions={[TILE_PERMISSION.OPPORTUNITIES]}>
				<OpportunitiesTile />
			</Guard>
			<Guard permissions={[TILE_PERMISSION.DELIVERY]}>
				<DeliveryTile />
			</Guard>
			<Guard permissions={[TILE_PERMISSION.SUBSCRIPTIONS]}>
				<SubscriptionsTile />
			</Guard>
		</div>
	</div>
);

const OperationsPending: FC = (): ReactElement => (
	<RouteSkeleton>
		<CardGridSkeleton
			count={4}
			className="lg:grid-cols-2"
			cardClassName="h-56"
		/>
	</RouteSkeleton>
);

export const Route = createFileRoute("/_authenticated/operations/")({
	beforeLoad: checkRoutePermissions({ permissions: [PERMISSION.SOURCE_READ] }),
	loader: ({ context }) =>
		prefetchOverview(context.queryClient, context.permissions),
	component: OperationsPage,
	pendingComponent: OperationsPending,
});
