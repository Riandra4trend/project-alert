export const SERVICE_TAG = {
	DB: "app/DbService",
	CACHE: "app/CacheService",
	QUEUE: "app/QueueService",
	JOB_QUEUE: "app/JobQueueService",
	MAIL: "app/MailService",
	STORAGE: "app/StorageService",
	AUTH: "app/AuthService",
	HEALTH_PROBE: "app/HealthProbe",
	LLM: "app/LlmService",
} as const;
