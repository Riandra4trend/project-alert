import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import type { TChoiceOption } from "#/routes/_authenticated/profile/_constants/profile-choices.ts";

type TChoiceRadioGroupProps = {
	name: string;
	legend: string;
	options: readonly TChoiceOption[];
	value: string;
	onChange: (value: string) => void;
};

export const ChoiceRadioGroup: FC<TChoiceRadioGroupProps> = (
	props,
): ReactElement => (
	<fieldset className="flex min-w-0 flex-col gap-2">
		<legend className="sr-only">{props.legend}</legend>
		{A.map(props.options, (option) => (
			<label
				key={option.value}
				htmlFor={`${props.name}-${option.value}`}
				className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50"
			>
				<input
					id={`${props.name}-${option.value}`}
					type="radio"
					name={props.name}
					value={option.value}
					checked={props.value === option.value}
					aria-describedby={`${props.name}-${option.value}-description`}
					className="mt-0.5 size-4 shrink-0 accent-primary outline-none"
					onChange={() => props.onChange(option.value)}
				/>
				<span className="flex min-w-0 flex-col gap-0.5">
					<span className="text-sm font-medium">{option.label}</span>
					<span
						id={`${props.name}-${option.value}-description`}
						className="text-xs text-muted-foreground"
					>
						{option.description}
					</span>
				</span>
			</label>
		))}
	</fieldset>
);
