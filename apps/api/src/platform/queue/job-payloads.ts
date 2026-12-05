import { QUEUE_NAME } from "#/platform/queue/queue-names.ts";

export type TSourceCollectJob = {
	runId: string;
	sourceId: string;
};

export type TOpportunityMatchJob = {
	opportunityIds: readonly string[];
	batchKey: string;
};

export type TMatchBackfillJob = {
	userId: string;
	requestedAt: string;
};

export type TNotificationDeliverJob = {
	notificationId: string;
	requestedAt: string;
};

export type TNotificationDigestJob = {
	userId: string;
	slot: string;
};

export type TSourceQueryJob = {
	queryId: string;
	requestedAt: string;
};

export type TDiscoveryRunJob = {
	searchId: string;
	requestedAt: string;
};

export type TDiscoveryCollectedJob = {
	queryId: string;
	finishedAt: string;
};

export type TDiscoveryRescoreJob = {
	entityIds: readonly string[];
	batchKey: string;
};

export type TDiscoveryAlertJob = {
	searchId: string;
	runAt: string;
};

export type TJobPayloadByQueue = {
	[QUEUE_NAME.SOURCE_COLLECT]: TSourceCollectJob;
	[QUEUE_NAME.OPPORTUNITY_MATCH]: TOpportunityMatchJob;
	[QUEUE_NAME.MATCH_BACKFILL]: TMatchBackfillJob;
	[QUEUE_NAME.NOTIFICATION_DELIVER]: TNotificationDeliverJob;
	[QUEUE_NAME.NOTIFICATION_DIGEST]: TNotificationDigestJob;
	[QUEUE_NAME.SOURCE_QUERY]: TSourceQueryJob;
	[QUEUE_NAME.DISCOVERY_RUN]: TDiscoveryRunJob;
	[QUEUE_NAME.DISCOVERY_COLLECTED]: TDiscoveryCollectedJob;
	[QUEUE_NAME.DISCOVERY_RESCORE]: TDiscoveryRescoreJob;
	[QUEUE_NAME.DISCOVERY_ALERT]: TDiscoveryAlertJob;
};
