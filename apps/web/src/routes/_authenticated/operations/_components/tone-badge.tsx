import { cn } from "@app/components/lib/utils";
import { Badge } from "@app/components/ui/badge";
import type { FC, ReactElement } from "react";
import {
	type TTone,
	toneDotClass,
} from "#/routes/_authenticated/operations/_utils/tone.ts";

type TToneBadgeProps = {
	tone: TTone;
	label: string;
};

export const ToneBadge: FC<TToneBadgeProps> = (props): ReactElement => (
	<Badge variant="outline" className="gap-1.5 font-normal whitespace-nowrap">
		<span className={cn("size-1.5 rounded-full", toneDotClass(props.tone))} />
		{props.label}
	</Badge>
);
