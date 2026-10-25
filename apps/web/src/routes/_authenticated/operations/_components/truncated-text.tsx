import { NOT_SET } from "@app/format";
import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@app/components/ui/popover";
import type { FC, ReactElement } from "react";
import { truncateText } from "#/routes/_authenticated/operations/_utils/ops-format.ts";

type TTruncatedTextProps = {
	text: string | null;
};

export const TruncatedText: FC<TTruncatedTextProps> = (props): ReactElement =>
	props.text === null ? (
		<span className="text-muted-foreground">{NOT_SET}</span>
	) : (
		<Popover>
			<PopoverTrigger asChild>
				<button
					type="button"
					aria-label={OPERATIONS_UI_MESSAGE.SHOW_FULL_ERROR}
					className="max-w-64 cursor-pointer text-left text-xs text-destructive underline decoration-dotted underline-offset-2"
				>
					{truncateText(props.text)}
				</button>
			</PopoverTrigger>
			<PopoverContent align="start" className="w-96">
				<p className="text-xs break-words whitespace-pre-wrap">{props.text}</p>
			</PopoverContent>
		</Popover>
	);
