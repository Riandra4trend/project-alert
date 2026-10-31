import { StatusTabs, type TStatusTab } from "@app/components/ui/status-tabs";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import { searchLenient } from "#/libs/table/search-lenient.ts";
import { SavedOpportunityList } from "#/routes/_authenticated/saved/_components/saved-opportunity-list.tsx";
import { SavedSearchList } from "#/routes/_authenticated/saved/_components/saved-search-list.tsx";
import {
	SAVED_TAB,
	savedPageSearchSchema,
	type TSavedTab,
} from "#/routes/_authenticated/saved/_constants/saved.ts";
import {
	savedLoader,
	useSavedTabs,
} from "#/routes/_authenticated/saved/_hooks/use-saved.ts";
import { ListPageSkeleton } from "#/routes/_components/list-page-skeleton.tsx";

const savedSearchValidate = searchLenient(savedPageSearchSchema);

const SAVED = OPPORTUNITY_UI_MESSAGE.SAVED_PAGE;

const SAVED_TABS: readonly TStatusTab<TSavedTab>[] = [
	{ value: SAVED_TAB.OPPORTUNITIES, label: SAVED.TAB_OPPORTUNITIES },
	{ value: SAVED_TAB.SEARCHES, label: SAVED.TAB_SEARCHES },
];

const SavedPage: FC = (): ReactElement => {
	const tabs = useSavedTabs();

	return (
		<div className="flex flex-col gap-5">
			<header className="flex flex-col gap-1">
				<h1 className="text-xl font-semibold">{SAVED.TITLE}</h1>
				<p className="text-sm text-muted-foreground">{SAVED.DESCRIPTION}</p>
			</header>
			<StatusTabs
				tabs={SAVED_TABS}
				value={tabs.tab}
				onChange={tabs.onTab}
				label={SAVED.TABS_LABEL}
			/>
			{match(tabs.tab)
				.with(SAVED_TAB.OPPORTUNITIES, () => <SavedOpportunityList />)
				.with(SAVED_TAB.SEARCHES, () => <SavedSearchList />)
				.exhaustive()}
		</div>
	);
};

const SavedPending: FC = (): ReactElement => <ListPageSkeleton />;

export const Route = createFileRoute("/_authenticated/saved/")({
	validateSearch: savedSearchValidate,
	loaderDeps: ({ search }) => ({ search }),
	loader: ({ context, deps }) => savedLoader(context.queryClient, deps.search),
	component: SavedPage,
	pendingComponent: SavedPending,
});
