import { z } from "zod";
import {
	billingEventTypeSchema,
	planCodeSchema,
} from "./subscription-enums.ts";

export const BILLING_EVENT_LIMIT = {
	EVENT_ID_MAX: 120,
	USER_ID_MAX: 120,
} as const;

export const billingWebhookEventSchema = z.object({
	id: z.string().min(1).max(BILLING_EVENT_LIMIT.EVENT_ID_MAX),
	type: billingEventTypeSchema,
	createdAt: z.iso.datetime(),
	data: z.object({
		userId: z.string().min(1).max(BILLING_EVENT_LIMIT.USER_ID_MAX),
		planCode: planCodeSchema,
		checkoutSessionId: z.uuid().nullable(),
	}),
});
export type TBillingWebhookEvent = z.infer<typeof billingWebhookEventSchema>;
