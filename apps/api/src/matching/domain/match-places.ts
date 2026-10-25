import { REGION, REGION_COUNTRIES, type TRegion } from "@app/schemas";
import { A, D } from "@mobily/ts-belt";

const REGION_KEYS: readonly string[] = D.values(REGION);

const isRegion = (value: string): value is TRegion =>
	A.includes(REGION_KEYS, value);

export const coversWorldwide = (regions: readonly string[]): boolean =>
	A.includes(regions, REGION.WORLDWIDE);

export const countriesOf = (
	countries: readonly string[],
	regions: readonly string[],
): readonly string[] =>
	A.uniq([
		...countries,
		...A.flat(
			A.map(
				A.filter(regions, isRegion),
				(region): readonly string[] => REGION_COUNTRIES[region],
			),
		),
	]);
