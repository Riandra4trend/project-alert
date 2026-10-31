import {
	type TConfirmedAction,
	useConfirmedAction,
} from "#/routes/_authenticated/_hooks/use-confirmed-action.ts";
import { useSavedSearchDelete } from "#/routes/_authenticated/saved/_hooks/use-saved.ts";

export type TSavedSearchRemoval = {
	confirm: TConfirmedAction<string>;
	isPending: boolean;
};

export const useSavedSearchRemoval = (): TSavedSearchRemoval => {
	const remove = useSavedSearchDelete();
	const confirm = useConfirmedAction<string>((id) => remove.mutate({ id }));
	return { confirm, isPending: remove.isPending };
};
