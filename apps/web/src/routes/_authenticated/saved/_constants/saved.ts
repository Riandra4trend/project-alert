import { z } from "zod";

export const SAVED_TAB = {
	OPPORTUNITIES: "opportunities",
	SEARCHES: "searches",
} as const;
export type TSavedTab = (typeof SAVED_TAB)[keyof typeof SAVED_TAB];

export const SAVED_PAGE_SIZE = 20;

export const savedPageSearchSchema = z.object({
	tab: z.enum(SAVED_TAB).default(SAVED_TAB.OPPORTUNITIES),
	page: z.coerce.number().int().min(1).default(1),
});
export type TSavedPageSearch = z.output<typeof savedPageSearchSchema>;

export const META_SEPARATOR = " · ";
