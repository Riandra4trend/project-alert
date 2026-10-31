export const MS_PER_HOUR = 3_600_000;
export const MS_PER_DAY = 86_400_000;

export const daysBefore = (now: Date, days: number): Date =>
	new Date(now.getTime() - days * MS_PER_DAY);

export const daysAfter = (now: Date, days: number): Date =>
	new Date(now.getTime() + days * MS_PER_DAY);

export const hoursBefore = (now: Date, hours: number): Date =>
	new Date(now.getTime() - hours * MS_PER_HOUR);

export const hoursAfter = (now: Date, hours: number): Date =>
	new Date(now.getTime() + hours * MS_PER_HOUR);
