import { Field } from "@app/components/ui/field";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@app/components/ui/select";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import type { TOption } from "#/libs/opportunity/filter-options.ts";
import { NONE_VALUE } from "#/routes/_authenticated/profile/_constants/profile-options.ts";

type TNullableSelectProps = {
	id: string;
	label: string;
	description?: string;
	noneLabel: string;
	value: string | null;
	options: readonly TOption[];
	onChange: (value: string | null) => void;
};

export const NullableSelect: FC<TNullableSelectProps> = (
	props,
): ReactElement => (
	<Field id={props.id} label={props.label} description={props.description}>
		{(control): ReactElement => (
			<Select
				value={props.value ?? NONE_VALUE}
				onValueChange={(value) =>
					props.onChange(value === NONE_VALUE ? null : value)
				}
			>
				<SelectTrigger {...control} className="w-full">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value={NONE_VALUE}>{props.noneLabel}</SelectItem>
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
