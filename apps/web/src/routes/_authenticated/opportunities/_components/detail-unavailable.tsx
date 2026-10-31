import { Button } from "@app/components/ui/button";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { Link } from "@tanstack/react-router";
import { Lock, SearchX, TriangleAlert } from "lucide-react";
import type { FC, ReactElement } from "react";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;

export const DetailLocked: FC = (): ReactElement => (
	<section className="flex flex-col items-center gap-4 rounded-lg border p-8 text-center">
		<Lock aria-hidden className="size-8 text-muted-foreground" />
		<h1 className="text-lg font-semibold">{DETAIL.LOCKED_TITLE}</h1>
		<p className="max-w-prose text-sm text-muted-foreground">
			{DETAIL.LOCKED_DESCRIPTION}
		</p>
		<div className="flex flex-wrap justify-center gap-2">
			<Button asChild>
				<Link to="/billing">{OPPORTUNITY_UI_MESSAGE.UPGRADE}</Link>
			</Button>
			<Button asChild variant="outline">
				<Link to="/opportunities">{DETAIL.BACK}</Link>
			</Button>
		</div>
	</section>
);

export const DetailMissing: FC = (): ReactElement => (
	<section className="flex flex-col items-center gap-4 rounded-lg border p-8 text-center">
		<SearchX aria-hidden className="size-8 text-muted-foreground" />
		<h1 className="text-lg font-semibold">{DETAIL.NOT_FOUND_TITLE}</h1>
		<p className="max-w-prose text-sm text-muted-foreground">
			{DETAIL.NOT_FOUND_DESCRIPTION}
		</p>
		<Button asChild variant="outline">
			<Link to="/opportunities">{DETAIL.BACK}</Link>
		</Button>
	</section>
);

type TDetailFailedProps = {
	onRetry: () => void;
};

export const DetailFailed: FC<TDetailFailedProps> = (props): ReactElement => (
	<section className="flex flex-col items-center gap-4 rounded-lg border p-8 text-center">
		<TriangleAlert aria-hidden className="size-8 text-destructive" />
		<p role="alert" className="max-w-prose text-sm">
			{DETAIL.LOAD_FAILED}
		</p>
		<Button type="button" variant="outline" onClick={props.onRetry}>
			{DETAIL.RETRY}
		</Button>
	</section>
);
