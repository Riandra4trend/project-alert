import { Guard } from "@app/components/guard/guard";
import { FormSkeleton } from "@app/components/skeleton/form-skeleton";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { checkRoutePermissions } from "#/libs/auth/route-guard.ts";
import { FormPage } from "#/routes/_authenticated/_components/form-page.tsx";
import { ToneBadge } from "#/routes/_authenticated/operations/_components/tone-badge.tsx";
import {
	sourceGetOptions,
	sourceRunsOptions,
} from "#/routes/_authenticated/operations/_hooks/use-source-queries.ts";
import {
	sourceHealthLabel,
	sourceStatusLabel,
} from "#/routes/_authenticated/operations/_utils/source-labels.ts";
import {
	sourceHealthTone,
	sourceStatusTone,
} from "#/routes/_authenticated/operations/_utils/tone.ts";
import { SourceAdapterCard } from "#/routes/_authenticated/operations/sources/_components/source-adapter-card.tsx";
import { SourceRecentRuns } from "#/routes/_authenticated/operations/sources/_components/source-recent-runs.tsx";
import { SourceSettingsForm } from "#/routes/_authenticated/operations/sources/_components/source-settings-form.tsx";
import {
	recentRunsInput,
	useSourceDetail,
} from "#/routes/_authenticated/operations/sources/_hooks/use-source-detail.ts";
import { FormPageSkeleton } from "#/routes/_components/form-page-skeleton.tsx";

const SourceDetailPage: FC = (): ReactElement => {
	const source = useSourceDetail();

	return (
		<FormPage
			parentLabel={M.SOURCES_TITLE}
			parentTo="/operations/sources"
			title={source.name}
			description={M.SOURCE_DETAILS_DESCRIPTION}
			meta={
				<div className="flex flex-wrap gap-2">
					<ToneBadge
						tone={sourceStatusTone(source.status)}
						label={sourceStatusLabel(source.status)}
					/>
					<ToneBadge
						tone={sourceHealthTone(source.health)}
						label={sourceHealthLabel(source.health)}
					/>
				</div>
			}
		>
			<div className="flex flex-col gap-6">
				<Guard permissions={[PERMISSION.SOURCE_UPDATE]}>
					<SourceSettingsForm key={source.updatedAt} source={source} />
				</Guard>
				<SourceAdapterCard source={source} />
				<SourceRecentRuns sourceId={source.id} />
			</div>
		</FormPage>
	);
};

const SourceDetailPending: FC = (): ReactElement => (
	<FormPageSkeleton>
		<FormSkeleton fields={7} twoColumn />
		<FormSkeleton fields={6} />
	</FormPageSkeleton>
);

export const Route = createFileRoute(
	"/_authenticated/operations/sources/$sourceId",
)({
	beforeLoad: checkRoutePermissions({ permissions: [PERMISSION.SOURCE_READ] }),
	loader: ({ context, params }) =>
		Promise.all([
			context.queryClient.ensureQueryData(sourceGetOptions(params.sourceId)),
			context.queryClient.ensureQueryData(
				sourceRunsOptions(recentRunsInput(params.sourceId)),
			),
		]),
	component: SourceDetailPage,
	pendingComponent: SourceDetailPending,
});
