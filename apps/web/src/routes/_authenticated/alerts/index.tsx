import { FadeIn } from "@app/components/motion/fade-in";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@app/components/ui/tabs";
import { ALERTS_UI_MESSAGE } from "@app/messages";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { ALERTS_TAB, alertsSearchSchema } from "#/libs/alerts/alerts-search.ts";
import { searchLenient } from "#/libs/table/search-lenient.ts";
import { AlertHistoryTab } from "#/routes/_authenticated/alerts/_components/alert-history-tab.tsx";
import { AlertMatchesTab } from "#/routes/_authenticated/alerts/_components/alert-matches-tab.tsx";
import { AlertSettingsTab } from "#/routes/_authenticated/alerts/_components/alert-settings-tab.tsx";
import { useAlertsTab } from "#/routes/_authenticated/alerts/_hooks/use-alerts-search.ts";

const AlertsPage: FC = (): ReactElement => {
	const { tab, onTabChange } = useAlertsTab();

	return (
		<div className="flex w-full flex-col gap-6">
			<div className="flex flex-col gap-1">
				<h1 className="text-xl font-semibold">{ALERTS_UI_MESSAGE.TITLE}</h1>
				<p className="text-sm text-muted-foreground">
					{ALERTS_UI_MESSAGE.DESCRIPTION}
				</p>
			</div>
			<Tabs value={tab} onValueChange={onTabChange}>
				<TabsList aria-label={ALERTS_UI_MESSAGE.TABS_LABEL}>
					<TabsTrigger value={ALERTS_TAB.MATCHES}>
						{ALERTS_UI_MESSAGE.TAB_MATCHES}
					</TabsTrigger>
					<TabsTrigger value={ALERTS_TAB.HISTORY}>
						{ALERTS_UI_MESSAGE.TAB_HISTORY}
					</TabsTrigger>
					<TabsTrigger value={ALERTS_TAB.SETTINGS}>
						{ALERTS_UI_MESSAGE.TAB_SETTINGS}
					</TabsTrigger>
				</TabsList>
				<TabsContent value={ALERTS_TAB.MATCHES}>
					<FadeIn>
						<AlertMatchesTab />
					</FadeIn>
				</TabsContent>
				<TabsContent value={ALERTS_TAB.HISTORY}>
					<FadeIn>
						<AlertHistoryTab />
					</FadeIn>
				</TabsContent>
				<TabsContent value={ALERTS_TAB.SETTINGS}>
					<FadeIn>
						<AlertSettingsTab />
					</FadeIn>
				</TabsContent>
			</Tabs>
		</div>
	);
};

export const Route = createFileRoute("/_authenticated/alerts/")({
	validateSearch: searchLenient(alertsSearchSchema),
	component: AlertsPage,
});
