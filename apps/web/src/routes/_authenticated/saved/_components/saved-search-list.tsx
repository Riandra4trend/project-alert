import { Button } from "@app/components/ui/button";
import { formatDate } from "@app/format";
import {
	OPPORTUNITY_UI_MESSAGE,
	OPPORTUNITY_TYPE_PLURAL_LABEL,
} from "@app/messages";
import { A } from "@mobily/ts-belt";
import { Link } from "@tanstack/react-router";
import { Search, Trash2 } from "lucide-react";
import type { FC, ReactElement } from "react";
import {
	activeFilterCount,
	LISTING_PATH,
	savedSearchTarget,
} from "#/libs/opportunity/listing-search.ts";
import { filterCountLabel } from "#/libs/opportunity/summary-labels.ts";
import { ConfirmDialog } from "#/routes/_authenticated/_components/confirm-dialog.tsx";
import { useSavedSearchRemoval } from "#/routes/_authenticated/saved/_hooks/use-saved-search-removal.ts";
import { META_SEPARATOR } from "#/routes/_authenticated/saved/_constants/saved.ts";
import { useSavedSearches } from "#/routes/_authenticated/saved/_hooks/use-saved.ts";

const SAVED = OPPORTUNITY_UI_MESSAGE.SAVED_PAGE;

export const SavedSearchList: FC = (): ReactElement => {
	const searches = useSavedSearches();
	const removal = useSavedSearchRemoval();

	return (
		<div className="flex flex-col gap-3">
			<p className="text-xs text-muted-foreground">
				{A.length(searches.items)} / {searches.limit} {SAVED.SEARCH_LIMIT}
			</p>
			{A.isEmpty(searches.items) ? (
				<p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
					{SAVED.SEARCHES_EMPTY}
				</p>
			) : (
				<ul className="flex flex-col gap-2">
					{A.map(searches.items, (item) => {
						const target = savedSearchTarget(item.filters);
						return (
							<li
								key={item.id}
								className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
							>
								<div className="flex min-w-0 flex-col gap-0.5">
									<span className="font-medium break-words">{item.name}</span>
									<span className="text-xs text-muted-foreground">
										{item.filters.type === undefined
											? OPPORTUNITY_UI_MESSAGE.ALL_TITLE
											: OPPORTUNITY_TYPE_PLURAL_LABEL[item.filters.type]}
										{META_SEPARATOR}
										{filterCountLabel(activeFilterCount(item.filters))}
										{META_SEPARATOR}
										{formatDate(item.createdAt)}
									</span>
								</div>
								<div className="flex gap-2">
									<Button asChild size="sm">
										<Link to={LISTING_PATH[target.kind]} search={target.search}>
											<Search />
											{SAVED.SEARCH_OPEN}
										</Link>
									</Button>
									<Button
										type="button"
										variant="outline"
										size="sm"
										aria-label={`${SAVED.SEARCH_DELETE_LABEL}: ${item.name}`}
										disabled={removal.isPending}
										onClick={() => removal.confirm.request(item.id)}
									>
										<Trash2 />
										{SAVED.SEARCH_DELETE}
									</Button>
								</div>
							</li>
						);
					})}
				</ul>
			)}
			<ConfirmDialog
				open={removal.confirm.open}
				title={SAVED.SEARCH_DELETE_TITLE}
				description={SAVED.SEARCH_DELETE_DESCRIPTION}
				confirmLabel={SAVED.SEARCH_DELETE}
				destructive
				onOpenChange={removal.confirm.onOpenChange}
				onConfirm={removal.confirm.onConfirm}
			/>
		</div>
	);
};
