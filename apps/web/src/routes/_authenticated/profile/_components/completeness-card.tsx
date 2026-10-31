import { Card, CardContent } from "@app/components/ui/card";
import { PROFILE_UI_MESSAGE } from "@app/messages";
import { Sparkles } from "lucide-react";
import type { FC, ReactElement } from "react";
import type { TCompletenessTip } from "#/libs/profile/completeness-tip.ts";
import { PROFILE_FIELD_ID } from "#/routes/_authenticated/profile/_constants/profile-field-id.ts";

type TCompletenessCardProps = {
	completeness: number;
	exists: boolean;
	tip: TCompletenessTip | null;
};

const COPY = PROFILE_UI_MESSAGE.COMPLETENESS;
const PERCENT_MIN = 0;
const PERCENT_MAX = 100;

export const CompletenessCard: FC<TCompletenessCardProps> = (
	props,
): ReactElement => (
	<Card>
		<CardContent className="flex flex-col gap-4">
			{!props.exists && (
				<div className="flex gap-3 rounded-lg border border-primary/30 bg-primary/5 p-4">
					<Sparkles
						aria-hidden
						className="mt-0.5 size-4 shrink-0 text-primary"
					/>
					<div className="flex flex-col gap-1">
						<p className="text-sm font-medium">{COPY.WELCOME_TITLE}</p>
						<p className="text-xs text-muted-foreground">{COPY.WELCOME_BODY}</p>
					</div>
				</div>
			)}
			<div className="flex flex-col gap-2">
				<div className="flex items-center justify-between gap-2">
					<p id={PROFILE_FIELD_ID.COMPLETENESS} className="text-sm font-medium">
						{COPY.TITLE}
					</p>
					<span className="text-sm tabular-nums text-muted-foreground">
						{`${String(props.completeness)}%`}
					</span>
				</div>
				<div
					role="progressbar"
					aria-labelledby={PROFILE_FIELD_ID.COMPLETENESS}
					aria-valuemin={PERCENT_MIN}
					aria-valuemax={PERCENT_MAX}
					aria-valuenow={props.completeness}
					className="h-2 w-full overflow-hidden rounded-full bg-muted"
				>
					<div
						className="h-full rounded-full bg-primary transition-[width]"
						style={{ width: `${String(props.completeness)}%` }}
					/>
				</div>
				<p className="text-xs text-muted-foreground">
					{props.tip === null
						? COPY.DONE
						: `${COPY.NEXT_STEP} ${PROFILE_UI_MESSAGE.TIP[props.tip]}`}
				</p>
			</div>
		</CardContent>
	</Card>
);
