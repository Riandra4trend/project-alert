import { Field } from "@app/components/ui/field";
import { Input } from "@app/components/ui/input";
import { Textarea } from "@app/components/ui/textarea";
import { PROFILE_UI_MESSAGE } from "@app/messages";
import { PROFILE_LIMIT } from "@app/schemas";
import type { FC, ReactElement } from "react";
import { pickKey } from "#/libs/profile/profile-form-values.ts";
import { FieldCounter } from "#/routes/_authenticated/_components/field-counter.tsx";
import { NullableSelect } from "#/routes/_authenticated/profile/_components/nullable-select.tsx";
import { ProfileSection } from "#/routes/_authenticated/profile/_components/profile-section.tsx";
import {
	PROFILE_FIELD_ID,
	PROFILE_SECTION_ID,
} from "#/routes/_authenticated/profile/_constants/profile-field-id.ts";
import {
	SENIORITY_KEYS,
	SENIORITY_OPTIONS,
} from "#/routes/_authenticated/profile/_constants/profile-options.ts";
import type { TProfileFormSectionProps } from "#/routes/_authenticated/profile/_hooks/use-career-profile-form.ts";
const FIELD = PROFILE_UI_MESSAGE.FIELD;
const SECTION = PROFILE_UI_MESSAGE.SECTION;

export const ProfessionalSection: FC<TProfileFormSectionProps> = (
	props,
): ReactElement => (
	<ProfileSection
		id={PROFILE_SECTION_ID.PROFESSIONAL}
		title={SECTION.PROFESSIONAL_TITLE}
		description={SECTION.PROFESSIONAL_DESCRIPTION}
	>
		<props.form.Field name="headline">
			{(field) => (
				<Field
					id={PROFILE_FIELD_ID.HEADLINE}
					label={FIELD.HEADLINE}
					labelAside={
						<FieldCounter
							length={field.state.value.length}
							max={PROFILE_LIMIT.HEADLINE_MAX}
						/>
					}
					errors={field.state.meta.errors}
				>
					{(control): ReactElement => (
						<Input
							{...control}
							value={field.state.value}
							placeholder={FIELD.HEADLINE_PLACEHOLDER}
							maxLength={PROFILE_LIMIT.HEADLINE_MAX}
							onBlur={field.handleBlur}
							onChange={(event) => field.handleChange(event.target.value)}
						/>
					)}
				</Field>
			)}
		</props.form.Field>
		<props.form.Field name="summary">
			{(field) => (
				<Field
					id={PROFILE_FIELD_ID.SUMMARY}
					label={FIELD.SUMMARY}
					labelAside={
						<FieldCounter
							length={field.state.value.length}
							max={PROFILE_LIMIT.SUMMARY_MAX}
						/>
					}
					errors={field.state.meta.errors}
				>
					{(control): ReactElement => (
						<Textarea
							{...control}
							value={field.state.value}
							placeholder={FIELD.SUMMARY_PLACEHOLDER}
							maxLength={PROFILE_LIMIT.SUMMARY_MAX}
							className="min-h-32"
							onBlur={field.handleBlur}
							onChange={(event) => field.handleChange(event.target.value)}
						/>
					)}
				</Field>
			)}
		</props.form.Field>
		<div className="grid gap-6 sm:grid-cols-2">
			<props.form.Field name="seniority">
				{(field) => (
					<NullableSelect
						id={PROFILE_FIELD_ID.SENIORITY}
						label={FIELD.SENIORITY}
						noneLabel={FIELD.NOT_SET}
						value={field.state.value}
						options={SENIORITY_OPTIONS}
						onChange={(value) =>
							field.handleChange(pickKey(SENIORITY_KEYS, value))
						}
					/>
				)}
			</props.form.Field>
			<props.form.Field name="yearsExperience">
				{(field) => (
					<Field
						id={PROFILE_FIELD_ID.YEARS}
						label={FIELD.YEARS}
						description={FIELD.YEARS_HINT}
						errors={field.state.meta.errors}
					>
						{(control): ReactElement => (
							<Input
								{...control}
								type="number"
								inputMode="numeric"
								min={0}
								max={PROFILE_LIMIT.YEARS_MAX}
								step={1}
								value={field.state.value}
								placeholder={FIELD.YEARS_PLACEHOLDER}
								onBlur={field.handleBlur}
								onChange={(event) => field.handleChange(event.target.value)}
							/>
						)}
					</Field>
				)}
			</props.form.Field>
		</div>
	</ProfileSection>
);
