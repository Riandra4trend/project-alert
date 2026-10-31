import { A, D } from "@mobily/ts-belt";
import type { TCareerProfileFields } from "@app/schemas";

type TCareerProfileField = keyof TCareerProfileFields;

export const profileChangedFields = (
	previous: TCareerProfileFields,
	next: TCareerProfileFields,
): readonly TCareerProfileField[] =>
	A.filter(
		D.keys(next) as readonly TCareerProfileField[],
		(field): boolean =>
			JSON.stringify(previous[field]) !== JSON.stringify(next[field]),
	);
