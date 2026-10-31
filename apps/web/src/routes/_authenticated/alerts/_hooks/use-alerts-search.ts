import { D } from "@mobily/ts-belt";
import { getRouteApi } from "@tanstack/react-router";
import {
	ALERTS_TAB,
	alertsTabOf,
	type TAlertsSearch,
	type TAlertsTab,
} from "#/libs/alerts/alerts-search.ts";

const alertsRouteApi = getRouteApi("/_authenticated/alerts/");

export type TAlertsTabState = {
	tab: TAlertsTab;
	onTabChange: (next: string) => void;
};

export type TAlertsSearchChange = (patch: Partial<TAlertsSearch>) => void;

export const useAlertsSearch = (): TAlertsSearch => alertsRouteApi.useSearch();

export const useAlertsTab = (): TAlertsTabState => {
	const navigate = alertsRouteApi.useNavigate();
	const { tab } = alertsRouteApi.useSearch();

	return {
		tab: tab ?? ALERTS_TAB.MATCHES,
		onTabChange: (next: string): void =>
			void navigate({ search: { tab: alertsTabOf(next) }, replace: true }),
	};
};

export const useAlertsSearchChange = (): TAlertsSearchChange => {
	const navigate = alertsRouteApi.useNavigate();
	return (patch): void => {
		void navigate({ search: (prev) => D.merge(prev, patch) });
	};
};
