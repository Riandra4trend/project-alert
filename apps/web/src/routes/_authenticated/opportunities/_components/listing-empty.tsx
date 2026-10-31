import { Button } from "@app/components/ui/button";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { SearchX } from "lucide-react";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";

type TListingEmptyProps = {
	filtered: boolean;
	delayed: boolean;
	onClear: () => void;
};

const emptyMessageOf = (props: TListingEmptyProps): string =>
	match(props)
		.with({ filtered: true }, () => OPPORTUNITY_UI_MESSAGE.EMPTY_FILTERED)
		.with({ delayed: true }, () => OPPORTUNITY_UI_MESSAGE.EMPTY_DELAYED)
		.otherwise(() => OPPORTUNITY_UI_MESSAGE.EMPTY_NONE);

export const ListingEmpty: FC<TListingEmptyProps> = (props): ReactElement => (
	<section className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8 text-center">
		<SearchX aria-hidden className="size-8 text-muted-foreground" />
		<h2 className="text-base font-medium">
			{OPPORTUNITY_UI_MESSAGE.EMPTY_TITLE}
		</h2>
		<p className="max-w-prose text-sm text-muted-foreground">
			{emptyMessageOf(props)}
		</p>
		{props.filtered && (
			<Button type="button" variant="outline" size="sm" onClick={props.onClear}>
				{OPPORTUNITY_UI_MESSAGE.CLEAR_FILTERS}
			</Button>
		)}
	</section>
);
