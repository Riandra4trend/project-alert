import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import type { TSource } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { DataTable } from "#/routes/_authenticated/_components/data-table.tsx";
import { useSourceTable } from "#/routes/_authenticated/operations/sources/_hooks/use-source-table.tsx";

type TSourceTableProps = {
	sources: readonly TSource[];
};

export const SourceTable: FC<TSourceTableProps> = (props): ReactElement => {
	const table = useSourceTable(props.sources);

	return (
		<DataTable
			table={table}
			emptyMessage={OPERATIONS_UI_MESSAGE.SOURCES_EMPTY}
		/>
	);
};
