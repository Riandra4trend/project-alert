import { Switch } from "@app/components/ui/switch";
import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import type { TSource } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { ConfirmDialog } from "#/routes/_authenticated/_components/confirm-dialog.tsx";
import { useSourceEnabled } from "#/routes/_authenticated/operations/sources/_hooks/use-source-enabled.ts";

type TSourceEnabledCellProps = {
	source: TSource;
};

export const SourceEnabledCell: FC<TSourceEnabledCellProps> = (
	props,
): ReactElement => {
	const toggle = useSourceEnabled(props.source);

	return (
		<>
			<Switch
				checked={toggle.checked}
				disabled={toggle.disabled}
				aria-label={OPERATIONS_UI_MESSAGE.ENABLE_SOURCE}
				onCheckedChange={toggle.onCheckedChange}
			/>
			<ConfirmDialog
				open={toggle.confirm.open}
				title={OPERATIONS_UI_MESSAGE.DISABLE_CONFIRM_TITLE}
				description={OPERATIONS_UI_MESSAGE.DISABLE_CONFIRM_DESCRIPTION}
				confirmLabel={OPERATIONS_UI_MESSAGE.DISABLE}
				destructive
				onOpenChange={toggle.confirm.onOpenChange}
				onConfirm={toggle.confirm.onConfirm}
			/>
		</>
	);
};
