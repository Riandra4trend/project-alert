import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import type { FC, ReactElement, ReactNode } from "react";
import { DataTable } from "#/routes/_authenticated/_components/data-table.tsx";
import {
	type TRunTableInput,
	useRunTable,
} from "#/routes/_authenticated/operations/_hooks/use-run-table.tsx";

type TRunTableProps = TRunTableInput & {
	toolbar?: ReactNode;
};

export const RunTable: FC<TRunTableProps> = (props): ReactElement => {
	const table = useRunTable(props);

	return (
		<DataTable
			table={table}
			emptyMessage={OPERATIONS_UI_MESSAGE.RUNS_EMPTY}
			toolbar={props.toolbar}
			paginated={props.onChange !== undefined}
		/>
	);
};
