import { opportunityListInputSchema } from "@app/schemas";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { LISTING_KIND } from "#/libs/opportunity/listing-search.ts";
import { searchLenient } from "#/libs/table/search-lenient.ts";
import { OpportunityListing } from "#/routes/_authenticated/opportunities/_components/opportunity-listing.tsx";
import { listingLoader } from "#/routes/_authenticated/opportunities/_hooks/use-opportunity-listing.ts";
import { ListPageSkeleton } from "#/routes/_components/list-page-skeleton.tsx";

const listingSearchValidate = searchLenient(opportunityListInputSchema);

const OpportunitiesPage: FC = (): ReactElement => (
	<OpportunityListing kind={LISTING_KIND.ALL} search={Route.useSearch()} />
);

const OpportunitiesPending: FC = (): ReactElement => <ListPageSkeleton />;

export const Route = createFileRoute("/_authenticated/opportunities/")({
	validateSearch: listingSearchValidate,
	loaderDeps: ({ search }) => ({ search }),
	loader: ({ context, deps }) =>
		listingLoader(context.queryClient, LISTING_KIND.ALL, deps.search),
	component: OpportunitiesPage,
	pendingComponent: OpportunitiesPending,
});
