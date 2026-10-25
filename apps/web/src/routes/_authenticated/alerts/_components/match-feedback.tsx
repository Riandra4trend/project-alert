import { Button } from "@app/components/ui/button";
import { ALERTS_UI_MESSAGE } from "@app/messages";
import { MATCH_FEEDBACK, type TMatchFeedback } from "@app/schemas";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import type { FC, ReactElement } from "react";
import type { TMatchFeedbackControl } from "#/routes/_authenticated/alerts/_hooks/use-alert-matches.ts";

type TMatchFeedbackProps = {
	id: string;
	feedback: TMatchFeedback | null;
	control: TMatchFeedbackControl;
};

export const MatchFeedback: FC<TMatchFeedbackProps> = (props): ReactElement => (
	<fieldset className="flex flex-wrap items-center gap-2">
		<legend className="sr-only">
			{ALERTS_UI_MESSAGE.MATCHES.FEEDBACK_LABEL}
		</legend>
		<Button
			type="button"
			size="sm"
			variant={
				props.feedback === MATCH_FEEDBACK.RELEVANT ? "default" : "outline"
			}
			aria-pressed={props.feedback === MATCH_FEEDBACK.RELEVANT}
			disabled={props.control.pending}
			onClick={() =>
				props.control.onFeedback(
					props.id,
					props.feedback,
					MATCH_FEEDBACK.RELEVANT,
				)
			}
		>
			<ThumbsUp aria-hidden />
			{ALERTS_UI_MESSAGE.MATCHES.RELEVANT}
		</Button>
		<Button
			type="button"
			size="sm"
			variant={
				props.feedback === MATCH_FEEDBACK.NOT_RELEVANT ? "default" : "outline"
			}
			aria-pressed={props.feedback === MATCH_FEEDBACK.NOT_RELEVANT}
			disabled={props.control.pending}
			onClick={() =>
				props.control.onFeedback(
					props.id,
					props.feedback,
					MATCH_FEEDBACK.NOT_RELEVANT,
				)
			}
		>
			<ThumbsDown aria-hidden />
			{ALERTS_UI_MESSAGE.MATCHES.NOT_RELEVANT}
		</Button>
	</fieldset>
);
