import { z } from "zod";
import { countryCodeSchema } from "../taxonomy/countries.ts";

export const GEO_SCOPE_LIMIT = { NAME_MAX: 80 } as const;

export const geoScopeSchema = z.object({
	country: countryCodeSchema.nullable(),
	region: z.string().trim().max(GEO_SCOPE_LIMIT.NAME_MAX).nullable(),
	locality: z.string().trim().max(GEO_SCOPE_LIMIT.NAME_MAX).nullable(),
});
export type TGeoScope = z.infer<typeof geoScopeSchema>;

export const GEO_SCOPE_EMPTY: TGeoScope = {
	country: null,
	region: null,
	locality: null,
};
