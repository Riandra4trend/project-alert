import { Field } from "@app/components/ui/field";
import { Input } from "@app/components/ui/input";
import type { FC, ReactElement } from "react";
import { parseNumberInput } from "#/routes/_authenticated/operations/_utils/number-input.ts";

type TNumberFieldProps = {
	id: string;
	label: string;
	value: number | null;
	errors: readonly unknown[];
	min?: number;
	max?: number;
	hint?: string;
	disabled?: boolean;
	onBlur: () => void;
	onChange: (value: number | null) => void;
};

export const NumberField: FC<TNumberFieldProps> = (props): ReactElement => (
	<Field
		id={props.id}
		label={props.label}
		description={props.hint}
		errors={props.errors}
	>
		{(control): ReactElement => (
			<Input
				{...control}
				type="number"
				inputMode="numeric"
				step={1}
				min={props.min}
				max={props.max}
				value={props.value ?? ""}
				disabled={props.disabled}
				onBlur={props.onBlur}
				onChange={(event) =>
					props.onChange(parseNumberInput(event.target.value))
				}
			/>
		)}
	</Field>
);
