import { Button } from "@app/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@app/components/ui/dropdown-menu";
import { APP_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import { MoreHorizontal } from "lucide-react";
import { type FC, Fragment, type ReactElement } from "react";
import type { TOpsAction } from "#/routes/_authenticated/operations/_constants/ops-action.ts";
import { useVisibleOpsActions } from "#/routes/_authenticated/operations/_hooks/use-visible-ops-actions.ts";

type TOpsActionsMenuProps = {
	actions: readonly TOpsAction[];
};

export const OpsActionsMenu: FC<TOpsActionsMenuProps> = (
	props,
): ReactElement => {
	const visible = useVisibleOpsActions(props.actions);

	return A.isEmpty(visible) ? (
		<Fragment />
	) : (
		<DropdownMenu modal={false}>
			<DropdownMenuTrigger asChild>
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label={APP_MESSAGE.ROW_ACTIONS}
					className="data-[state=open]:bg-accent"
				>
					<MoreHorizontal />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-48">
				{A.mapWithIndex(visible, (index, action) => (
					<Fragment key={action.id}>
						{action.destructive && index > 0 && <DropdownMenuSeparator />}
						<DropdownMenuItem
							variant={action.destructive ? "destructive" : "default"}
							disabled={action.disabled}
							onSelect={action.onSelect}
						>
							<action.icon />
							{action.label}
						</DropdownMenuItem>
					</Fragment>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
