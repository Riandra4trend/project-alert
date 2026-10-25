import { Field } from "@app/components/ui/field";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@app/components/ui/select";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement, ReactNode } from "react";
import type { TOption } from "#/libs/opportunity/filter-options.ts";

type TSettingsSelectProps = {
	id: string;
	label: string;
	value: string;
	options: readonly TOption[];
	description?: ReactNode;
	onChange: (value: string) => void;
};

export const SettingsSelect: FC<TSettingsSelectProps> = (
	props,
): ReactElement => (
	<Field id={props.id} label={props.label} description={props.description}>
		{(control): ReactElement => (
			<Select value={props.value} onValueChange={props.onChange}>
				<SelectTrigger {...control} className="w-full">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{A.map(props.options, (option) => (
						<SelectItem key={option.value} value={option.value}>
							{option.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		)}
	</Field>
);
