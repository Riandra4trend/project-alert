import { cn } from "@app/components/lib/utils";
import { Badge } from "@app/components/ui/badge";
import { FRESHNESS_LABEL, OPPORTUNITY_TYPE_LABEL } from "@app/messages";
import {
	FRESHNESS,
	OPPORTUNITY_TYPE,
	type TFreshness,
	type TOpportunityType,
} from "@app/schemas";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";

type TTypeBadgeProps = {
	type: TOpportunityType;
};

export const TypeBadge: FC<TTypeBadgeProps> = (props): ReactElement => (
	<Badge
		variant="outline"
		className={cn(
			match(props.type)
				.with(
					OPPORTUNITY_TYPE.JOB,
					() => "border-sky-500/40 text-sky-700 dark:text-sky-300",
				)
				.with(
					OPPORTUNITY_TYPE.FREELANCE_PROJECT,
					() => "border-violet-500/40 text-violet-700 dark:text-violet-300",
				)
				.exhaustive(),
		)}
	>
		{OPPORTUNITY_TYPE_LABEL[props.type]}
	</Badge>
);

type TFreshnessBadgeProps = {
	freshness: TFreshness;
};

export const FreshnessBadge: FC<TFreshnessBadgeProps> = (
	props,
): ReactElement => (
	<Badge
		variant={props.freshness === FRESHNESS.NEW ? "default" : "outline"}
		className={cn(
			props.freshness === FRESHNESS.UNKNOWN && "text-muted-foreground",
		)}
	>
		{FRESHNESS_LABEL[props.freshness]}
	</Badge>
);
