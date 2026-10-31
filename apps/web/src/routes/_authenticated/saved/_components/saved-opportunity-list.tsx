import { Button } from "@app/components/ui/button";
import { formatDate } from "@app/format";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import { Link } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { ListingPagination } from "#/routes/_authenticated/opportunities/_components/listing-pagination.tsx";
import { OpportunityCard } from "#/routes/_authenticated/opportunities/_components/opportunity-card.tsx";
import { META_SEPARATOR } from "#/routes/_authenticated/saved/_constants/saved.ts";
import { useSavedOpportunities } from "#/routes/_authenticated/saved/_hooks/use-saved.ts";

const SAVED = OPPORTUNITY_UI_MESSAGE.SAVED_PAGE;

export const SavedOpportunityList: FC = (): ReactElement => {
	const saved = useSavedOpportunities();

	return A.isEmpty(saved.list.items) ? (
		<section className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-6">
			<p className="text-sm text-muted-foreground">
				{SAVED.OPPORTUNITIES_EMPTY}
			</p>
			<Button asChild size="sm">
				<Link to="/opportunities">{SAVED.BROWSE}</Link>
			</Button>
		</section>
	) : (
		<div className="flex flex-col gap-3">
			<ul className="flex flex-col gap-3">
				{A.map(saved.list.items, (item) => (
					<li key={item.opportunity.id} className="flex flex-col gap-1">
						<OpportunityCard opportunity={item.opportunity} />
						<p className="px-1 text-xs text-muted-foreground">
							{SAVED.SAVED_AT} {formatDate(item.savedAt)}
							{item.note !== null && `${META_SEPARATOR}${item.note}`}
						</p>
					</li>
				))}
			</ul>
			{saved.pageCount > 1 && (
				<ListingPagination
					page={saved.list.page}
					pageCount={saved.pageCount}
					onPage={saved.onPage}
				/>
			)}
		</div>
	);
};
