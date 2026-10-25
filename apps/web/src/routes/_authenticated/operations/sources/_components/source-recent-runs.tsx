import { Button } from "@app/components/ui/button";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { Link } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { RunTable } from "#/routes/_authenticated/operations/_components/run-table.tsx";
import { useSourceRecentRuns } from "#/routes/_authenticated/operations/sources/_hooks/use-source-detail.ts";

type TSourceRecentRunsProps = {
	sourceId: string;
};

export const SourceRecentRuns: FC<TSourceRecentRunsProps> = (
	props,
): ReactElement => {
	const runs = useSourceRecentRuns(props.sourceId);

	return (
		<section className="flex flex-col gap-3">
			<div className="flex items-center justify-between gap-4">
				<h2 className="text-lg font-semibold">{M.RECENT_RUNS}</h2>
				<Button variant="outline" size="sm" asChild>
					<Link to="/operations/runs" search={{ sourceId: props.sourceId }}>
						{M.VIEW_ALL_RUNS}
					</Link>
				</Button>
			</div>
			<RunTable list={runs} />
		</section>
	);
};
