import { ALERTS_UI_MESSAGE } from "@app/messages";
import { createFileRoute } from "@tanstack/react-router";
import { CircleCheck, CircleX, LinkIcon, LoaderCircle } from "lucide-react";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import { UNSUBSCRIBE_STATE } from "#/libs/alerts/unsubscribe-state.ts";
import { searchLenient } from "#/libs/table/search-lenient.ts";
import { AuthLayout } from "#/routes/_components/auth-layout.tsx";
import { UnsubscribeResult } from "#/routes/unsubscribe/_components/unsubscribe-result.tsx";
import { unsubscribeSearchSchema } from "#/routes/unsubscribe/_constants/unsubscribe-search.ts";
import { useUnsubscribe } from "#/routes/unsubscribe/_hooks/use-unsubscribe.ts";

const MESSAGE = ALERTS_UI_MESSAGE.UNSUBSCRIBE;

const UnsubscribePage: FC = (): ReactElement => {
	const view = useUnsubscribe();
	const actionLabel = view.signedIn ? MESSAGE.MANAGE : MESSAGE.SIGN_IN;
	const actionTo = view.signedIn ? "/alerts" : "/login";

	return (
		<AuthLayout>
			{match(view.state)
				.with(UNSUBSCRIBE_STATE.PENDING, () => (
					<UnsubscribeResult
						icon={LoaderCircle}
						tone="bg-muted text-muted-foreground"
						title={MESSAGE.PENDING_TITLE}
						description={MESSAGE.PENDING_DESCRIPTION}
						actionLabel={actionLabel}
						actionTo={actionTo}
						busy
					/>
				))
				.with(UNSUBSCRIBE_STATE.SUCCESS, () => (
					<UnsubscribeResult
						icon={CircleCheck}
						tone="bg-emerald-500/10 text-emerald-500"
						title={MESSAGE.SUCCESS_TITLE}
						description={MESSAGE.SUCCESS_DESCRIPTION}
						actionLabel={actionLabel}
						actionTo={actionTo}
					/>
				))
				.with(UNSUBSCRIBE_STATE.INVALID, () => (
					<UnsubscribeResult
						icon={CircleX}
						tone="bg-destructive/10 text-destructive"
						title={MESSAGE.INVALID_TITLE}
						description={MESSAGE.INVALID_DESCRIPTION}
						actionLabel={actionLabel}
						actionTo={actionTo}
					/>
				))
				.with(UNSUBSCRIBE_STATE.MISSING, () => (
					<UnsubscribeResult
						icon={LinkIcon}
						tone="bg-muted text-muted-foreground"
						title={MESSAGE.MISSING_TITLE}
						description={MESSAGE.MISSING_DESCRIPTION}
						actionLabel={actionLabel}
						actionTo={actionTo}
					/>
				))
				.exhaustive()}
		</AuthLayout>
	);
};

export const Route = createFileRoute("/unsubscribe/")({
	validateSearch: searchLenient(unsubscribeSearchSchema),
	component: UnsubscribePage,
});
