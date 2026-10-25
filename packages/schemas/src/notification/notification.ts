import { z } from "zod";
import { opportunityTypeSchema } from "../opportunity/opportunity-enums.ts";
import { paginated, paginationSchema } from "../shared/pagination.ts";
import {
	alertFrequencySchema,
	deliveryStatusSchema,
	notificationChannelSchema,
	notificationKindSchema,
	notificationSkipReasonSchema,
	notificationStatusSchema,
} from "./notification-enums.ts";

const dateTimeSchema = z.iso.datetime();

export const NOTIFICATION_LIMIT = {
	HOUR_MAX: 23,
	WEEKDAY_MAX: 6,
	DAILY_CAP_MAX: 100,
	TIMEZONE_MAX: 64,
} as const;

export const notificationPreferenceSchema = z.object({
	emailEnabled: z.boolean(),
	frequency: alertFrequencySchema,
	digestHour: z.number().int().min(0).max(NOTIFICATION_LIMIT.HOUR_MAX),
	digestWeekday: z.number().int().min(0).max(NOTIFICATION_LIMIT.WEEKDAY_MAX),
	timezone: z.string().min(1).max(NOTIFICATION_LIMIT.TIMEZONE_MAX),
	pausedUntil: dateTimeSchema.nullable(),
	dailyCap: z.number().int().min(1).max(NOTIFICATION_LIMIT.DAILY_CAP_MAX),
});
export type TNotificationPreference = z.infer<
	typeof notificationPreferenceSchema
>;

export const notificationPreferenceUpdateInputSchema =
	notificationPreferenceSchema;
export type TNotificationPreferenceUpdateInput = z.infer<
	typeof notificationPreferenceUpdateInputSchema
>;

export const notificationSchema = z.object({
	id: z.uuid(),
	opportunityId: z.uuid(),
	opportunityTitle: z.string(),
	opportunityType: opportunityTypeSchema,
	organizationName: z.string().nullable(),
	channel: notificationChannelSchema,
	kind: notificationKindSchema,
	status: notificationStatusSchema,
	skipReason: notificationSkipReasonSchema.nullable(),
	score: z.number().int().nullable(),
	attempts: z.number().int().min(0),
	createdAt: dateTimeSchema,
	sentAt: dateTimeSchema.nullable(),
});
export type TNotification = z.infer<typeof notificationSchema>;

export const notificationListInputSchema = paginationSchema.extend({
	status: notificationStatusSchema.optional(),
});
export type TNotificationListInput = z.infer<
	typeof notificationListInputSchema
>;

export const notificationListSchema = paginated(notificationSchema);
export type TNotificationList = z.infer<typeof notificationListSchema>;

export const notificationAdminSchema = notificationSchema.extend({
	userId: z.string(),
	userEmail: z.string(),
	lastError: z.string().nullable(),
});
export type TNotificationAdmin = z.infer<typeof notificationAdminSchema>;

export const notificationAdminListInputSchema = paginationSchema.extend({
	status: notificationStatusSchema.optional(),
	userId: z.string().optional(),
});
export type TNotificationAdminListInput = z.infer<
	typeof notificationAdminListInputSchema
>;

export const notificationAdminListSchema = paginated(notificationAdminSchema);
export type TNotificationAdminList = z.infer<
	typeof notificationAdminListSchema
>;

export const notificationIdInputSchema = z.object({ id: z.uuid() });
export type TNotificationIdInput = z.infer<typeof notificationIdInputSchema>;

export const notificationUnsubscribeInputSchema = z.object({
	token: z.string().min(16).max(128),
});
export type TNotificationUnsubscribeInput = z.infer<
	typeof notificationUnsubscribeInputSchema
>;

export const notificationUnsubscribeOutputSchema = z.object({
	unsubscribed: z.boolean(),
});
export type TNotificationUnsubscribeOutput = z.infer<
	typeof notificationUnsubscribeOutputSchema
>;

const countSchema = z.object({
	key: z.string(),
	count: z.number().int().min(0),
});

export const notificationStatsSchema = z.object({
	byStatus24h: z.array(countSchema),
	deliveries24h: z.number().int().min(0),
	failures24h: z.number().int().min(0),
	successRate24h: z.number().min(0).max(1).nullable(),
	pendingDigest: z.number().int().min(0),
	queued: z.number().int().min(0),
	matches24h: z.number().int().min(0),
});
export type TNotificationStats = z.infer<typeof notificationStatsSchema>;

export const deliveryAttemptSchema = z.object({
	id: z.uuid(),
	kind: notificationKindSchema,
	status: deliveryStatusSchema,
	notificationCount: z.number().int().min(0),
	error: z.string().nullable(),
	createdAt: dateTimeSchema,
});
export type TDeliveryAttempt = z.infer<typeof deliveryAttemptSchema>;
