import { FormSkeleton } from "@app/components/skeleton/form-skeleton";
import { ALERTS_UI_MESSAGE } from "@app/messages";
import type { FC, ReactElement } from "react";
import { match } from "ts-pattern";
import { EmptyState } from "#/routes/_authenticated/_components/empty-state.tsx";
import { AlertSettingsForm } from "#/routes/_authenticated/alerts/_components/alert-settings-form.tsx";
import { LIST_VIEW } from "#/routes/_authenticated/alerts/_constants/alerts-view.ts";
import { useAlertSettings } from "#/routes/_authenticated/alerts/_hooks/use-alert-settings.ts";

export const AlertSettingsTab: FC = (): ReactElement => {
	const settings = useAlertSettings();

	return match(settings)
		.with({ view: LIST_VIEW.READY }, (ready) => (
			<AlertSettingsForm
				preference={ready.preference}
				entitlements={ready.entitlements}
			/>
		))
		.with({ view: LIST_VIEW.ERROR }, () => (
			<EmptyState message={ALERTS_UI_MESSAGE.SETTINGS.LOAD_FAILED} />
		))
		.otherwise(() => <FormSkeleton fields={6} />);
};
