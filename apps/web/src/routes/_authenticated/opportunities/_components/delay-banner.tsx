import { Button } from "@app/components/ui/button";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import type { TOpportunityAccess } from "@app/schemas";
import { Link } from "@tanstack/react-router";
import { Hourglass } from "lucide-react";
import type { FC, ReactElement } from "react";
import { match, P } from "ts-pattern";
import { delayNotice } from "#/libs/opportunity/access-notice.ts";

type TDelayBannerProps = {
	access: TOpportunityAccess;
};

export const DelayBanner: FC<TDelayBannerProps> = (
	props,
): ReactElement | null =>
	match(delayNotice(props.access))
		.with(P.nullish, (): null => null)
		.otherwise((notice) => (
			<aside className="flex flex-col gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-start gap-3">
					<Hourglass
						aria-hidden
						className="mt-0.5 size-5 shrink-0 text-amber-600"
					/>
					<div className="flex flex-col gap-1">
						<p className="text-sm font-medium">{notice}</p>
						<p className="text-sm text-muted-foreground">
							{OPPORTUNITY_UI_MESSAGE.DELAY_UPGRADE}
						</p>
					</div>
				</div>
				<Button asChild size="sm" className="self-start sm:self-center">
					<Link to="/billing">{OPPORTUNITY_UI_MESSAGE.UPGRADE}</Link>
				</Button>
			</aside>
		));
