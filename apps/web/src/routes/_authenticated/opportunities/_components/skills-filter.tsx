import { Button } from "@app/components/ui/button";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { OPPORTUNITY_FILTER_SKILLS_MAX, type TFacetCount } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import { toggleSkill } from "#/libs/opportunity/listing-draft.ts";
import { skillLabel } from "#/libs/opportunity/summary-labels.ts";
import { LISTING_SKILL_OPTIONS_MAX } from "#/routes/_authenticated/opportunities/_constants/listing.ts";

type TSkillsFilterProps = {
	facets: readonly TFacetCount[];
	selected: readonly string[];
	onChange: (skills: readonly string[]) => void;
};

export const SkillsFilter: FC<TSkillsFilterProps> = (props): ReactElement => {
	const keys = A.uniq([
		...props.selected,
		...A.map(
			A.take(props.facets, LISTING_SKILL_OPTIONS_MAX),
			(facet) => facet.key,
		),
	]);

	return (
		<fieldset className="flex flex-col gap-2">
			<legend className="mb-2 text-sm font-medium">
				{OPPORTUNITY_UI_MESSAGE.FILTER_SKILLS}
			</legend>
			<p className="text-xs text-muted-foreground">
				{OPPORTUNITY_UI_MESSAGE.FILTER_SKILLS_HINT}
			</p>
			<div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
				{A.map(keys, (key) => {
					const active = A.includes(props.selected, key);
					return (
						<Button
							key={key}
							type="button"
							size="xs"
							variant={active ? "default" : "outline"}
							aria-pressed={active}
							onClick={() =>
								props.onChange(
									toggleSkill(
										props.selected,
										key,
										OPPORTUNITY_FILTER_SKILLS_MAX,
									),
								)
							}
						>
							{skillLabel(key)}
						</Button>
					);
				})}
			</div>
		</fieldset>
	);
};
