import { Card, CardContent } from "@app/components/ui/card";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import { notificationAdminListInputSchema } from "@app/schemas";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { checkRoutePermissions } from "#/libs/auth/route-guard.ts";
import { searchLenient } from "#/libs/table/search-lenient.ts";
import { PageHeader } from "#/routes/_authenticated/operations/_components/page-header.tsx";
import { StatList } from "#/routes/_authenticated/operations/_components/stat-list.tsx";
import { deliveryStatList } from "#/routes/_authenticated/operations/_utils/overview-stats.ts";
import { DeliveryTable } from "#/routes/_authenticated/operations/deliveries/_components/delivery-table.tsx";
import {
	notificationListOptions,
	notificationStatsOptions,
	useNotificationList,
	useNotificationListChange,
	useNotificationStats,
} from "#/routes/_authenticated/operations/deliveries/_hooks/use-deliveries.ts";
import { ListPageSkeleton } from "#/routes/_components/list-page-skeleton.tsx";

const DeliveriesPage: FC = (): ReactElement => {
	const stats = useNotificationStats();
	const list = useNotificationList();
	const onChange = useNotificationListChange();

	return (
		<div className="flex flex-col gap-6">
			<PageHeader
				title={M.DELIVERIES_TITLE}
				description={M.DELIVERIES_DESCRIPTION}
			/>
			<Card>
				<CardContent>
					<StatList
						stats={deliveryStatList(stats)}
						className="sm:grid-cols-5"
					/>
				</CardContent>
			</Card>
			<DeliveryTable list={list} onChange={onChange} />
		</div>
	);
};

const DeliveriesPending: FC = (): ReactElement => (
	<ListPageSkeleton toolbar pagination columns={8} />
);

const deliverySearchValidate = searchLenient(notificationAdminListInputSchema);

export const Route = createFileRoute("/_authenticated/operations/deliveries/")({
	validateSearch: deliverySearchValidate,
	beforeLoad: checkRoutePermissions({
		permissions: [PERMISSION.NOTIFICATION_READ],
	}),
	loaderDeps: ({ search }) => ({ search }),
	loader: ({ context, deps }) =>
		Promise.all([
			context.queryClient.ensureQueryData(notificationListOptions(deps.search)),
			context.queryClient.ensureQueryData(notificationStatsOptions()),
		]),
	component: DeliveriesPage,
	pendingComponent: DeliveriesPending,
});
