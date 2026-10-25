import { Button } from "@app/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@app/components/ui/card";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import type { TSource } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Loader2 } from "lucide-react";
import type { FC, ReactElement } from "react";
import { ConfirmDialog } from "#/routes/_authenticated/_components/confirm-dialog.tsx";
import { NumberField } from "#/routes/_authenticated/operations/_components/number-field.tsx";
import { rangeHint } from "#/routes/_authenticated/operations/_utils/number-input.ts";
import { SOURCE_SETTING_FIELDS } from "#/routes/_authenticated/operations/sources/_constants/source-setting-fields.ts";
import { useSourceSettingsForm } from "#/routes/_authenticated/operations/sources/_hooks/use-source-settings-form.ts";

type TSourceSettingsFormProps = {
	source: TSource;
};

export const SourceSettingsForm: FC<TSourceSettingsFormProps> = (
	props,
): ReactElement => {
	const { form, onSubmit, confirm, isPending } = useSourceSettingsForm(
		props.source,
	);

	return (
		<form onSubmit={onSubmit}>
			<Card>
				<CardHeader>
					<CardTitle>{M.SETTINGS_TITLE}</CardTitle>
					<CardDescription>{M.SETTINGS_DESCRIPTION}</CardDescription>
				</CardHeader>
				<CardContent className="grid gap-6 sm:grid-cols-2">
					{A.map(SOURCE_SETTING_FIELDS, (setting) => (
						<form.Field key={setting.name} name={setting.name}>
							{(field) => (
								<NumberField
									id={field.name}
									label={setting.label}
									min={setting.min}
									max={setting.max}
									hint={rangeHint(M.RANGE_HINT, setting.min, setting.max)}
									value={field.state.value}
									errors={field.state.meta.errors}
									onBlur={field.handleBlur}
									onChange={(value) => field.handleChange(value ?? Number.NaN)}
								/>
							)}
						</form.Field>
					))}
				</CardContent>
				<CardFooter className="justify-end border-t pt-6">
					<Button type="submit" disabled={isPending}>
						{isPending && <Loader2 className="animate-spin" />}
						{isPending ? M.SAVING : M.SAVE}
					</Button>
				</CardFooter>
			</Card>
			<ConfirmDialog
				open={confirm.open}
				title={M.SAVE_CONFIRM_TITLE}
				description={M.SAVE_CONFIRM_DESCRIPTION}
				onOpenChange={confirm.onOpenChange}
				onConfirm={confirm.onConfirm}
			/>
		</form>
	);
};
