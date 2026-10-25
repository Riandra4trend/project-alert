import { Button } from "@app/components/ui/button";
import { PROFILE_UI_MESSAGE } from "@app/messages";
import type { TCareerProfile } from "@app/schemas";
import { Loader2 } from "lucide-react";
import type { FC, ReactElement } from "react";
import { AlertScopeSection } from "#/routes/_authenticated/profile/_components/alert-scope-section.tsx";
import { PreferencesSection } from "#/routes/_authenticated/profile/_components/preferences-section.tsx";
import { ProfessionalSection } from "#/routes/_authenticated/profile/_components/professional-section.tsx";
import { RequirementsSection } from "#/routes/_authenticated/profile/_components/requirements-section.tsx";
import { SkillsSection } from "#/routes/_authenticated/profile/_components/skills-section.tsx";
import { ThresholdSection } from "#/routes/_authenticated/profile/_components/threshold-section.tsx";
import { useCareerProfileForm } from "#/routes/_authenticated/profile/_hooks/use-career-profile-form.ts";

type TCareerProfileFormProps = {
	profile: TCareerProfile;
};

export const CareerProfileForm: FC<TCareerProfileFormProps> = (
	props,
): ReactElement => {
	const { form, onSubmit } = useCareerProfileForm(props.profile);

	return (
		<form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
			<ProfessionalSection form={form} />
			<SkillsSection form={form} />
			<AlertScopeSection form={form} />
			<RequirementsSection form={form} />
			<PreferencesSection form={form} />
			<ThresholdSection
				form={form}
				storedThreshold={props.profile.matchThreshold}
			/>
			<form.Subscribe
				selector={(state) => [state.isSubmitting, state.isDirty] as const}
			>
				{([isSubmitting, isDirty]) => (
					<div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center justify-end gap-3 border-t bg-background/95 px-1 py-4 backdrop-blur">
						{(isDirty || !props.profile.exists) && (
							<p className="text-xs text-muted-foreground">
								{PROFILE_UI_MESSAGE.UNSAVED}
							</p>
						)}
						<Button
							type="submit"
							disabled={isSubmitting || (!isDirty && props.profile.exists)}
						>
							{isSubmitting && <Loader2 className="animate-spin" />}
							{isSubmitting
								? PROFILE_UI_MESSAGE.SAVING
								: PROFILE_UI_MESSAGE.SAVE}
						</Button>
					</div>
				)}
			</form.Subscribe>
		</form>
	);
};
