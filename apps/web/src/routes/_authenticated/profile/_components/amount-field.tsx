import { Field } from "@app/components/ui/field";
import { Input } from "@app/components/ui/input";
import { PROFILE_UI_MESSAGE } from "@app/messages";
import type { FC, ReactElement } from "react";

type TAmountFieldProps = {
	id: string;
	label: string;
	value: string;
	errors: readonly unknown[];
	onBlur: () => void;
	onChange: (value: string) => void;
};

export const AmountField: FC<TAmountFieldProps> = (props): ReactElement => (
	<Field id={props.id} label={props.label} errors={props.errors}>
		{(control): ReactElement => (
			<Input
				{...control}
				type="number"
				inputMode="decimal"
				min={0}
				value={props.value}
				placeholder={PROFILE_UI_MESSAGE.FIELD.AMOUNT_PLACEHOLDER}
				onBlur={props.onBlur}
				onChange={(event) => props.onChange(event.target.value)}
			/>
		)}
	</Field>
);
