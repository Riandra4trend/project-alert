import type {
	TCompensationPeriod,
	TDeliveryStatus,
	TMatchReason,
	TNotificationChannel,
	TNotificationKind,
	TNotificationSkipReason,
	TNotificationStatus,
	TOpportunityStatus,
	TOpportunityType,
	TRemoteType,
} from "@app/schemas";
import type { TNotificationPreferenceRow } from "#/notification/domain/notification-preference.ts";

export type TNotificationRow = {
	id: string;
	userId: string;
	opportunityId: string;
	matchId: string | null;
	channel: TNotificationChannel;
	kind: TNotificationKind;
	status: TNotificationStatus;
	skipReason: TNotificationSkipReason | null;
	idempotencyKey: string;
	attempts: number;
	lastError: string | null;
	deliveryId: string | null;
	sentAt: Date | null;
	createdAt: Date;
	updatedAt: Date;
};

export type TNotificationDraft = {
	userId: string;
	opportunityId: string;
	matchId: string;
	channel: TNotificationChannel;
	kind: TNotificationKind;
	status: TNotificationStatus;
	idempotencyKey: string;
};

export type TNotificationInserted = {
	id: string;
	userId: string;
	kind: TNotificationKind;
};

export type TAlertOpportunity = {
	id: string;
	title: string;
	type: TOpportunityType;
	organizationName: string | null;
	canonicalUrl: string;
	locationText: string | null;
	remoteType: TRemoteType;
	compensationMin: number | null;
	compensationMax: number | null;
	compensationCurrency: string | null;
	compensationPeriod: TCompensationPeriod;
	compensationText: string | null;
	status: TOpportunityStatus;
	hiddenAt: Date | null;
	duplicateOfId: string | null;
	applicationDeadline: Date | null;
	sourceName: string;
	sourceAttribution: string | null;
};

export type TAlertView = {
	notificationId: string;
	userId: string;
	userEmail: string;
	userName: string;
	createdAt: Date;
	score: number | null;
	reasons: readonly TMatchReason[];
	opportunity: TAlertOpportunity;
};

export type TNotificationListRow = TNotificationRow & {
	opportunityTitle: string;
	opportunityType: TOpportunityType;
	organizationName: string | null;
	score: number | null;
	userEmail: string;
};

export type TDeliveryDraft = {
	userId: string;
	channel: TNotificationChannel;
	kind: TNotificationKind;
	status: TDeliveryStatus;
	attempt: number;
	notificationCount: number;
	error: string | null;
};

export type TDigestCandidate = {
	userId: string;
	preference: TNotificationPreferenceRow | null;
};

export type TStatusCount = {
	key: string;
	count: number;
};

export type TNotificationCounts = {
	byStatus: readonly TStatusCount[];
	deliveries: number;
	failures: number;
	pendingDigest: number;
	queued: number;
	matches: number;
};
