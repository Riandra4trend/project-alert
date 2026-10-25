import { usePermissions } from "@app/components/guard/use-permissions";
import { A } from "@mobily/ts-belt";
import type { TOpsAction } from "#/routes/_authenticated/operations/_constants/ops-action.ts";

export const useVisibleOpsActions = (
	actions: readonly TOpsAction[],
): readonly TOpsAction[] => {
	const { canAll } = usePermissions();

	return A.filter(
		actions,
		(action) => (action.available ?? true) && canAll(action.permissions),
	);
};
