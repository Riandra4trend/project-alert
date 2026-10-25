import { cn } from "@app/components/lib/utils";
import { Stagger, StaggerItem } from "@app/components/motion/stagger";
import { Button } from "@app/components/ui/button";
import { Link, type LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import type { FC, ReactElement } from "react";
import { AuthHeading } from "#/routes/_components/auth-heading.tsx";

type TUnsubscribeResultProps = {
	icon: LucideIcon;
	tone: string;
	title: string;
	description: string;
	actionLabel: string;
	actionTo: LinkProps["to"];
	busy?: boolean;
};

export const UnsubscribeResult: FC<TUnsubscribeResultProps> = (
	props,
): ReactElement => (
	<Stagger className="flex flex-col items-center gap-6 text-center">
		<StaggerItem>
			<div
				className={cn(
					"flex size-12 items-center justify-center rounded-full",
					props.tone,
				)}
			>
				<props.icon
					aria-hidden
					className={cn("size-6", props.busy === true && "animate-spin")}
				/>
			</div>
		</StaggerItem>
		<StaggerItem>
			<output aria-live="polite" aria-busy={props.busy === true}>
				<AuthHeading title={props.title} description={props.description} />
			</output>
		</StaggerItem>
		<StaggerItem className="w-full">
			<Button asChild variant="outline" className="w-full">
				<Link to={props.actionTo}>{props.actionLabel}</Link>
			</Button>
		</StaggerItem>
	</Stagger>
);
