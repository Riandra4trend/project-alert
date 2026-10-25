const NONE_ALLOWED = 0;

export const savedLimitMessageOf = (
	limit: number,
	reached: (limit: number) => string,
	unavailable: string,
): string => (limit === NONE_ALLOWED ? unavailable : reached(limit));
