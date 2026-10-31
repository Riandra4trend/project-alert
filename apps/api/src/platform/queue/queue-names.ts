export const QUEUE_NAME = {
	SOURCE_COLLECT: "source.collect",
	OPPORTUNITY_MATCH: "opportunity.match",
	MATCH_BACKFILL: "match.backfill",
	NOTIFICATION_DELIVER: "notification.deliver",
	NOTIFICATION_DIGEST: "notification.digest",
} as const;

export type TQueueName = (typeof QUEUE_NAME)[keyof typeof QUEUE_NAME];
