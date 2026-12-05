export const QUEUE_NAME = {
	SOURCE_COLLECT: "source.collect",
	OPPORTUNITY_MATCH: "opportunity.match",
	MATCH_BACKFILL: "match.backfill",
	NOTIFICATION_DELIVER: "notification.deliver",
	NOTIFICATION_DIGEST: "notification.digest",
	SOURCE_QUERY: "source.query",
	DISCOVERY_RUN: "discovery.run",
	DISCOVERY_COLLECTED: "discovery.collected",
	DISCOVERY_RESCORE: "discovery.rescore",
	DISCOVERY_ALERT: "discovery.alert",
} as const;

export type TQueueName = (typeof QUEUE_NAME)[keyof typeof QUEUE_NAME];
