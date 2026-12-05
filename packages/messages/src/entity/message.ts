export const ENTITY_MESSAGE = {
	NOT_FOUND: "Business or document not found.",
	HIDDEN: "The record is now hidden from discovery results.",
	UNHIDDEN: "The record is visible in discovery results again.",
	MERGE_CONFLICT:
		"These records have different website domains and were kept separate.",
	RETENTION_EXPIRED:
		"Data from this source passed its retention period and was removed.",
} as const;
