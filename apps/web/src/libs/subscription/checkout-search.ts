import { WEB_QUERY } from "@app/contract";
import { z } from "zod";

export const checkoutSearchSchema = z.object({
	[WEB_QUERY.SESSION]: z.uuid().optional().catch(undefined),
});

export type TCheckoutSearch = z.infer<typeof checkoutSearchSchema>;

export const checkoutSessionOf = (search: TCheckoutSearch): string | null =>
	search[WEB_QUERY.SESSION] ?? null;
