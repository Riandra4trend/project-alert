import { cn } from "@app/components/lib/utils";
import { ALERTS_UI_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import {
	scoreLabel,
	scoreSegmentsFilled,
	scoreTone,
} from "#/libs/alerts/match-display.ts";
import { SCORE_TONE_CLASS } from "#/routes/_authenticated/alerts/_constants/alerts-view.ts";

type TMatchScoreProps = {
	score: number;
};

export const MatchScore: FC<TMatchScoreProps> = (props): ReactElement => (
	<div className="flex min-w-28 flex-col gap-1">
		<span className="text-xs text-muted-foreground">
			{ALERTS_UI_MESSAGE.MATCHES.SCORE}
		</span>
		<span className="text-sm font-semibold tabular-nums">
			{scoreLabel(props.score)}
		</span>
		<div aria-hidden className="flex gap-0.5">
			{A.mapWithIndex(scoreSegmentsFilled(props.score), (index, filled) => (
				<span
					key={index}
					className={cn(
						"h-1.5 flex-1 rounded-full",
						filled ? SCORE_TONE_CLASS[scoreTone(props.score)] : "bg-muted",
					)}
				/>
			))}
		</div>
	</div>
);
