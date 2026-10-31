import { Skeleton } from "@app/components/ui/skeleton";
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle,
} from "@app/components/ui/card";
import { DASHBOARD_MESSAGE } from "@app/messages";
import { cn } from "@app/components/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { FC, ReactElement, ReactNode } from "react";
import { InlineError } from "#/routes/_authenticated/billing/_components/inline-error.tsx";

type TDashboardCardProps = {
	title: string;
	icon: LucideIcon;
	action?: ReactNode;
	className?: string;
	children: ReactNode;
};

type TCardFailureProps = {
	onRetry: () => void;
};

export const DashboardCard: FC<TDashboardCardProps> = (props): ReactElement => (
	<Card className={cn("h-full gap-4", props.className)}>
		<CardHeader>
			<CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
				<props.icon aria-hidden className="size-4 shrink-0" />
				<h2>{props.title}</h2>
			</CardTitle>
			{props.action !== undefined && <CardAction>{props.action}</CardAction>}
		</CardHeader>
		<CardContent className="flex flex-1 flex-col gap-4">
			{props.children}
		</CardContent>
	</Card>
);

export const CardPending: FC = (): ReactElement => (
	<div className="flex flex-col gap-2" aria-busy>
		<Skeleton className="h-6 w-1/2" />
		<Skeleton className="h-4 w-3/4" />
		<Skeleton className="h-4 w-2/3" />
	</div>
);

export const CardFailure: FC<TCardFailureProps> = (props): ReactElement => (
	<InlineError
		message={DASHBOARD_MESSAGE.CARD_ERROR}
		retryLabel={DASHBOARD_MESSAGE.RETRY}
		onRetry={props.onRetry}
	/>
);
