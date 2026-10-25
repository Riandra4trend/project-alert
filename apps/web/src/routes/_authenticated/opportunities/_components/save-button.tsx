import { Button } from "@app/components/ui/button";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { Bookmark, BookmarkCheck } from "lucide-react";
import type { FC, ReactElement } from "react";
import { useOpportunitySave } from "#/routes/_authenticated/opportunities/_hooks/use-opportunity-save.ts";

type TSaveButtonProps = {
	opportunityId: string;
	saved: boolean;
	title: string;
};

export const SaveButton: FC<TSaveButtonProps> = (props): ReactElement => {
	const save = useOpportunitySave();

	return (
		<Button
			type="button"
			variant={props.saved ? "secondary" : "outline"}
			size="sm"
			aria-pressed={props.saved}
			aria-label={`${props.saved ? OPPORTUNITY_UI_MESSAGE.UNSAVE_LABEL : OPPORTUNITY_UI_MESSAGE.SAVE_LABEL}: ${props.title}`}
			disabled={save.isPending}
			onClick={() => save.toggle(props.opportunityId, props.saved)}
		>
			{props.saved ? <BookmarkCheck /> : <Bookmark />}
			{props.saved ? OPPORTUNITY_UI_MESSAGE.SAVED : OPPORTUNITY_UI_MESSAGE.SAVE}
		</Button>
	);
};
