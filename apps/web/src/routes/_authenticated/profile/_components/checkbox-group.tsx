import { Checkbox } from "@app/components/ui/checkbox";
import { Label } from "@app/components/ui/label";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import type { TOption } from "#/libs/opportunity/filter-options.ts";

type TCheckboxGroupProps = {
	id: string;
	legend: string;
	description?: string;
	options: readonly TOption[];
	values: readonly string[];
	onToggle: (value: string) => void;
};

export const CheckboxGroup: FC<TCheckboxGroupProps> = (props): ReactElement => (
	<fieldset
		className="flex min-w-0 flex-col gap-2"
		aria-describedby={
			props.description === undefined ? undefined : `${props.id}-description`
		}
	>
		<legend className="mb-2 text-sm font-medium">{props.legend}</legend>
		{props.description !== undefined && (
			<p
				id={`${props.id}-description`}
				className="-mt-1 mb-1 text-xs text-muted-foreground"
			>
				{props.description}
			</p>
		)}
		<div className="grid gap-2 sm:grid-cols-2">
			{A.map(props.options, (option) => (
				<div key={option.value} className="flex items-center gap-2">
					<Checkbox
						id={`${props.id}-${option.value}`}
						checked={A.includes(props.values, option.value)}
						onCheckedChange={() => props.onToggle(option.value)}
					/>
					<Label
						htmlFor={`${props.id}-${option.value}`}
						className="font-normal"
					>
						{option.label}
					</Label>
				</div>
			))}
		</div>
	</fieldset>
);
