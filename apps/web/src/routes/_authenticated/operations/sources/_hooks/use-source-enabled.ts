import { usePermissions } from "@app/components/guard/use-permissions";
import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import type { TSource } from "@app/schemas";
import {
	type TConfirmedAction,
	useConfirmedAction,
} from "#/routes/_authenticated/_hooks/use-confirmed-action.ts";
import { useSourceUpdate } from "#/routes/_authenticated/operations/_hooks/use-source-queries.ts";

export type TSourceEnabled = {
	checked: boolean;
	disabled: boolean;
	confirm: TConfirmedAction<void>;
	onCheckedChange: (checked: boolean) => void;
};

export const useSourceEnabled = (source: TSource): TSourceEnabled => {
	const { canAll } = usePermissions();
	const enable = useSourceUpdate(OPERATIONS_UI_MESSAGE.SOURCE_ENABLED);
	const disable = useSourceUpdate(OPERATIONS_UI_MESSAGE.SOURCE_DISABLED);
	const confirm = useConfirmedAction<void>(() =>
		disable.mutate({ id: source.id, enabled: false }),
	);

	return {
		checked: source.enabled,
		disabled:
			!canAll([PERMISSION.SOURCE_UPDATE]) ||
			enable.isPending ||
			disable.isPending,
		confirm,
		onCheckedChange: (checked: boolean): void =>
			checked
				? enable.mutate({ id: source.id, enabled: true })
				: confirm.request(),
	};
};
