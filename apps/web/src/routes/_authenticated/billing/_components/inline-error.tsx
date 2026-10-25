import { Button } from "@app/components/ui/button";
import { CircleAlert } from "lucide-react";
import type { FC, ReactElement } from "react";

type TInlineErrorProps = {
	message: string;
	retryLabel: string;
	onRetry: () => void;
};

export const InlineError: FC<TInlineErrorProps> = (props): ReactElement => (
	<div
		role="alert"
		className="flex flex-wrap items-center gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm"
	>
		<CircleAlert aria-hidden className="size-4 shrink-0 text-destructive" />
		<span className="min-w-0 flex-1">{props.message}</span>
		<Button
			type="button"
			variant="outline"
			size="sm"
			onClick={(): void => props.onRetry()}
		>
			{props.retryLabel}
		</Button>
	</div>
);
