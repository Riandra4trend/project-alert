import { Stagger, StaggerItem } from "@app/components/motion/stagger";
import { DASHBOARD_MESSAGE } from "@app/messages";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { AlertSummaryCard } from "#/routes/_authenticated/dashboard/_components/alert-summary-card.tsx";
import { NotificationCard } from "#/routes/_authenticated/dashboard/_components/notification-card.tsx";
import { OperationsCard } from "#/routes/_authenticated/dashboard/_components/operations-card.tsx";
import { ProfileCard } from "#/routes/_authenticated/dashboard/_components/profile-card.tsx";
import { RecentMatchesCard } from "#/routes/_authenticated/dashboard/_components/recent-matches-card.tsx";
import { SavedCard } from "#/routes/_authenticated/dashboard/_components/saved-card.tsx";
import { SubscriptionCard } from "#/routes/_authenticated/dashboard/_components/subscription-card.tsx";
import { useDashboardGreeting } from "#/routes/_authenticated/dashboard/_hooks/use-dashboard.ts";

const DashboardPage: FC = (): ReactElement => {
	const greeting = useDashboardGreeting();

	return (
		<Stagger className="flex flex-col gap-6">
			<StaggerItem className="flex flex-col gap-1">
				<h1 className="text-xl font-semibold">{DASHBOARD_MESSAGE.TITLE}</h1>
				<p className="font-medium">{greeting}</p>
				<p className="text-sm text-muted-foreground">
					{DASHBOARD_MESSAGE.SUBTITLE}
				</p>
			</StaggerItem>
			<StaggerItem className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				<SubscriptionCard />
				<ProfileCard />
				<AlertSummaryCard />
			</StaggerItem>
			<StaggerItem>
				<RecentMatchesCard />
			</StaggerItem>
			<StaggerItem className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				<SavedCard />
				<NotificationCard />
				<OperationsCard />
			</StaggerItem>
		</Stagger>
	);
};

export const Route = createFileRoute("/_authenticated/dashboard/")({
	component: DashboardPage,
});
