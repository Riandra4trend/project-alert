import { Button } from "@app/components/ui/button";
import { DASHBOARD_MESSAGE } from "@app/messages";
import type { TCareerProfile } from "@app/schemas";
import { Link } from "@tanstack/react-router";
import { UserRound } from "lucide-react";
import type { FC, ReactElement } from "react";
import { match, P } from "ts-pattern";
import { CardLink } from "#/routes/_authenticated/dashboard/_components/card-link.tsx";
import {
	CardFailure,
	CardPending,
	DashboardCard,
} from "#/routes/_authenticated/dashboard/_components/dashboard-card.tsx";
import { useCareerProfile } from "#/routes/_authenticated/dashboard/_hooks/use-dashboard.ts";
import {
	percentLabel,
	profileNextAction,
} from "#/routes/_authenticated/dashboard/_utils/dashboard-labels.ts";

const COMPLETENESS_MAX = 100;

type TProfileDetailsProps = {
	profile: TCareerProfile;
};

const ProfileDetails: FC<TProfileDetailsProps> = (props): ReactElement => (
	<>
		<p className="text-2xl font-semibold tracking-tight tabular-nums">
			{percentLabel(props.profile.completeness)}
		</p>
		<progress
			aria-label={DASHBOARD_MESSAGE.PROFILE}
			value={props.profile.completeness}
			max={COMPLETENESS_MAX}
			className="h-2 w-full appearance-none overflow-hidden rounded-full bg-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary"
		/>
		{match(profileNextAction(props.profile))
			.with(P.string, (action) => (
				<Button asChild size="sm" className="self-start whitespace-normal">
					<Link to="/profile">{action}</Link>
				</Button>
			))
			.otherwise(() => (
				<p className="text-sm text-muted-foreground">
					{DASHBOARD_MESSAGE.PROFILE_COMPLETE}
				</p>
			))}
	</>
);

export const ProfileCard: FC = (): ReactElement => {
	const query = useCareerProfile();

	return (
		<DashboardCard
			title={DASHBOARD_MESSAGE.PROFILE}
			icon={UserRound}
			action={<CardLink to="/profile" label={DASHBOARD_MESSAGE.PROFILE_EDIT} />}
		>
			{match(query)
				.with({ isSuccess: true }, (result) => (
					<ProfileDetails profile={result.data} />
				))
				.with({ isError: true }, (result) => (
					<CardFailure onRetry={(): void => void result.refetch()} />
				))
				.otherwise(() => (
					<CardPending />
				))}
		</DashboardCard>
	);
};
