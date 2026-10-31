import { Button } from "@app/components/ui/button";
import { Field } from "@app/components/ui/field";
import { Input } from "@app/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@app/components/ui/popover";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import {
	SAVED_SEARCH_NAME_MAX,
	type TOpportunityListInput,
} from "@app/schemas";
import { BookmarkPlus } from "lucide-react";
import type { FC, ReactElement } from "react";
import type { TListingKind } from "#/libs/opportunity/listing-search.ts";
import { LISTING_FIELD_ID } from "#/routes/_authenticated/opportunities/_constants/listing.ts";
import { useSaveSearch } from "#/routes/_authenticated/opportunities/_hooks/use-save-search.ts";

type TSaveSearchPopoverProps = {
	kind: TListingKind;
	search: TOpportunityListInput;
};

export const SaveSearchPopover: FC<TSaveSearchPopoverProps> = (
	props,
): ReactElement => {
	const saveSearch = useSaveSearch(props.kind, props.search);
	const form = saveSearch.form;

	return (
		<Popover open={saveSearch.open} onOpenChange={saveSearch.onOpenChange}>
			<PopoverTrigger asChild>
				<Button variant="outline" size="sm">
					<BookmarkPlus />
					{OPPORTUNITY_UI_MESSAGE.SAVE_SEARCH}
				</Button>
			</PopoverTrigger>
			<PopoverContent align="end" className="w-80 max-w-[calc(100vw-2rem)]">
				<form onSubmit={saveSearch.onSubmit} className="flex flex-col gap-3">
					<p className="text-xs text-muted-foreground">
						{OPPORTUNITY_UI_MESSAGE.SAVE_SEARCH_HINT}
					</p>
					<form.Field name="name">
						{(field) => (
							<Field
								id={LISTING_FIELD_ID.SAVE_SEARCH_NAME}
								label={OPPORTUNITY_UI_MESSAGE.SAVE_SEARCH_NAME}
								errorMap={field.state.meta.errorMap}
							>
								{(control): ReactElement => (
									<Input
										{...control}
										value={field.state.value}
										maxLength={SAVED_SEARCH_NAME_MAX}
										placeholder={OPPORTUNITY_UI_MESSAGE.SAVE_SEARCH_PLACEHOLDER}
										onBlur={field.handleBlur}
										onChange={(event) => field.handleChange(event.target.value)}
									/>
								)}
							</Field>
						)}
					</form.Field>
					<Button
						type="submit"
						size="sm"
						className="self-end"
						disabled={saveSearch.isPending}
					>
						{OPPORTUNITY_UI_MESSAGE.SAVE_SEARCH_SUBMIT}
					</Button>
				</form>
			</PopoverContent>
		</Popover>
	);
};
