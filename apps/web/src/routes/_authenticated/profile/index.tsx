import { Stagger, StaggerItem } from "@app/components/motion/stagger";
import { CardSkeleton } from "@app/components/skeleton/card-grid-skeleton";
import { FormSkeleton } from "@app/components/skeleton/form-skeleton";
import { PageHeaderSkeleton } from "@app/components/skeleton/page-header-skeleton";
import { PROFILE_UI_MESSAGE } from "@app/messages";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { CareerProfileForm } from "#/routes/_authenticated/profile/_components/career-profile-form.tsx";
import { CompletenessCard } from "#/routes/_authenticated/profile/_components/completeness-card.tsx";
import {
	profileGetOptions,
	useProfileView,
} from "#/routes/_authenticated/profile/_hooks/use-profile.ts";
import { RouteSkeleton } from "#/routes/_components/route-skeleton.tsx";

const ProfilePage: FC = (): ReactElement => {
	const { profile, tip } = useProfileView();

	return (
		<Stagger className="mx-auto flex w-full max-w-3xl flex-col gap-6">
			<StaggerItem className="flex flex-col gap-1">
				<h1 className="text-2xl font-semibold tracking-tight">
					{PROFILE_UI_MESSAGE.TITLE}
				</h1>
				<p className="text-sm text-muted-foreground">
					{PROFILE_UI_MESSAGE.DESCRIPTION}
				</p>
			</StaggerItem>
			<StaggerItem>
				<CompletenessCard
					completeness={profile.completeness}
					exists={profile.exists}
					tip={tip}
				/>
			</StaggerItem>
			<StaggerItem>
				<CareerProfileForm profile={profile} />
			</StaggerItem>
		</Stagger>
	);
};

const ProfilePending: FC = (): ReactElement => (
	<RouteSkeleton>
		<PageHeaderSkeleton />
		<CardSkeleton className="h-24" />
		<FormSkeleton fields={4} textArea footer={false} />
		<FormSkeleton fields={2} />
	</RouteSkeleton>
);

export const Route = createFileRoute("/_authenticated/profile/")({
	loader: ({ context }) =>
		context.queryClient.ensureQueryData(profileGetOptions()),
	component: ProfilePage,
	pendingComponent: ProfilePending,
});
