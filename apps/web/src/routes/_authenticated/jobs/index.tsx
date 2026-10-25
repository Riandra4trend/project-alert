import { opportunityListInputSchema } from "@app/schemas";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { LISTING_KIND } from "#/libs/opportunity/listing-search.ts";
import { searchLenient } from "#/libs/table/search-lenient.ts";
import { OpportunityListing } from "#/routes/_authenticated/opportunities/_components/opportunity-listing.tsx";
import { listingLoader } from "#/routes/_authenticated/opportunities/_hooks/use-opportunity-listing.ts";
import { ListPageSkeleton } from "#/routes/_components/list-page-skeleton.tsx";

const listingSearchValidate = searchLenient(opportunityListInputSchema);

const JobsPage: FC = (): ReactElement => (
	<OpportunityListing kind={LISTING_KIND.JOB} search={Route.useSearch()} />
);

const JobsPending: FC = (): ReactElement => <ListPageSkeleton />;

export const Route = createFileRoute("/_authenticated/jobs/")({
	validateSearch: listingSearchValidate,
	loaderDeps: ({ search }) => ({ search }),
	loader: ({ context, deps }) =>
		listingLoader(context.queryClient, LISTING_KIND.JOB, deps.search),
	component: JobsPage,
	pendingComponent: JobsPending,
});
