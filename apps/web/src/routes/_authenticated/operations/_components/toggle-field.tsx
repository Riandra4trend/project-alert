import { Checkbox } from "@app/components/ui/checkbox";
import { Label } from "@app/components/ui/label";
import { Switch } from "@app/components/ui/switch";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import { toggleValue } from "#/routes/_authenticated/operations/_utils/toggle-value.ts";
import type { TEnumOption } from "#/routes/_authenticated/operations/_utils/enum-filter.ts";

type TSwitchFieldProps = {
	id: string;
	label: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
};

export const SwitchField: FC<TSwitchFieldProps> = (props): ReactElement => (
	<div className="flex items-center gap-3">
		<Switch
			id={props.id}
			checked={props.checked}
			onCheckedChange={props.onChange}
		/>
		<Label htmlFor={props.id}>{props.label}</Label>
	</div>
);

type TCheckGroupFieldProps = {
	id: string;
	label: string;
	options: readonly TEnumOption[];
	values: readonly string[];
	onChange: (values: readonly string[]) => void;
};

export const CheckGroupField: FC<TCheckGroupFieldProps> = (
	props,
): ReactElement => (
	<fieldset className="flex flex-col gap-2">
		<legend className="mb-2 text-sm font-medium">{props.label}</legend>
		{A.map(props.options, (option) => (
			<div key={option.value} className="flex items-center gap-2">
				<Checkbox
					id={`${props.id}-${option.value}`}
					checked={A.includes(props.values, option.value)}
					onCheckedChange={(checked) =>
						props.onChange(
							toggleValue(props.values, option.value, checked === true),
						)
					}
				/>
				<Label htmlFor={`${props.id}-${option.value}`}>{option.label}</Label>
			</div>
		))}
	</fieldset>
);
