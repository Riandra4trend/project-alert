import { Button } from "@app/components/ui/button";
import { ALERTS_UI_MESSAGE } from "@app/messages";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { FC, ReactElement } from "react";
import { pageCount } from "#/libs/alerts/alerts-search.ts";

type TAlertsPagerProps = {
	page: number;
	pageSize: number;
	total: number;
	onPageChange: (page: number) => void;
};

export const AlertsPager: FC<TAlertsPagerProps> = (props): ReactElement => {
	const pages = pageCount(props.total, props.pageSize);

	return (
		<nav
			aria-label={ALERTS_UI_MESSAGE.PAGINATION_LABEL}
			className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground"
		>
			<span>
				{ALERTS_UI_MESSAGE.PAGE} {props.page} {ALERTS_UI_MESSAGE.OF} {pages}
			</span>
			<div className="flex items-center gap-2">
				<Button
					variant="outline"
					size="sm"
					disabled={props.page <= 1}
					onClick={() => props.onPageChange(props.page - 1)}
				>
					<ChevronLeft />
					{ALERTS_UI_MESSAGE.PREVIOUS_PAGE}
				</Button>
				<Button
					variant="outline"
					size="sm"
					disabled={props.page >= pages}
					onClick={() => props.onPageChange(props.page + 1)}
				>
					{ALERTS_UI_MESSAGE.NEXT_PAGE}
					<ChevronRight />
				</Button>
			</div>
		</nav>
	);
};
