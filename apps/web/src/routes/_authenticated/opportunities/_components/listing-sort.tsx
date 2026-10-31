import { Label } from "@app/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@app/components/ui/select";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { OPPORTUNITY_SORT, type TOpportunitySort } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { LISTING_FIELD_ID } from "#/routes/_authenticated/opportunities/_constants/listing.ts";

type TListingSortProps = {
	value: TOpportunitySort;
	onChange: (value: string) => void;
};

export const ListingSort: FC<TListingSortProps> = (props): ReactElement => (
	<div className="flex items-center gap-2">
		<Label
			htmlFor={LISTING_FIELD_ID.SORT}
			className="text-sm whitespace-nowrap"
		>
			{OPPORTUNITY_UI_MESSAGE.SORT_LABEL}
		</Label>
		<Select value={props.value} onValueChange={props.onChange}>
			<SelectTrigger id={LISTING_FIELD_ID.SORT} size="sm" className="w-36">
				<SelectValue />
			</SelectTrigger>
			<SelectContent>
				<SelectItem value={OPPORTUNITY_SORT.NEWEST}>
					{OPPORTUNITY_UI_MESSAGE.SORT_NEWEST}
				</SelectItem>
				<SelectItem value={OPPORTUNITY_SORT.RELEVANCE}>
					{OPPORTUNITY_UI_MESSAGE.SORT_RELEVANCE}
				</SelectItem>
				<SelectItem value={OPPORTUNITY_SORT.COMPENSATION}>
					{OPPORTUNITY_UI_MESSAGE.SORT_COMPENSATION}
				</SelectItem>
			</SelectContent>
		</Select>
	</div>
);
