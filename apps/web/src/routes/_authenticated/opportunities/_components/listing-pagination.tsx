import { Button } from "@app/components/ui/button";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { FC, ReactElement } from "react";

type TListingPaginationProps = {
	page: number;
	pageCount: number;
	onPage: (page: number) => void;
};

export const ListingPagination: FC<TListingPaginationProps> = (
	props,
): ReactElement => (
	<nav
		aria-label={OPPORTUNITY_UI_MESSAGE.PAGINATION}
		className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground"
	>
		<span aria-live="polite">
			{OPPORTUNITY_UI_MESSAGE.PAGE} {props.page} {OPPORTUNITY_UI_MESSAGE.OF}{" "}
			{props.pageCount}
		</span>
		<div className="flex items-center gap-2">
			<Button
				type="button"
				variant="outline"
				size="sm"
				disabled={props.page <= 1}
				onClick={() => props.onPage(props.page - 1)}
			>
				<ChevronLeft />
				{OPPORTUNITY_UI_MESSAGE.PREVIOUS_PAGE}
			</Button>
			<Button
				type="button"
				variant="outline"
				size="sm"
				disabled={props.page >= props.pageCount}
				onClick={() => props.onPage(props.page + 1)}
			>
				{OPPORTUNITY_UI_MESSAGE.NEXT_PAGE}
				<ChevronRight />
			</Button>
		</div>
	</nav>
);
