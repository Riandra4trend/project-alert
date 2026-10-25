import { A, D } from "@mobily/ts-belt";
import { Logger } from "effect";
import { match, P } from "ts-pattern";
import { logger } from "#/platform/observability/logger.ts";

const EFFECT_LEVEL = {
	FATAL: "FATAL",
	ERROR: "ERROR",
	WARN: "WARN",
	DEBUG: "DEBUG",
	TRACE: "TRACE",
} as const;

type TStructuredEntry = {
	readonly level: string;
	readonly fiberId: string;
	readonly message: unknown;
	readonly cause: string | undefined;
	readonly annotations: Record<string, unknown>;
	readonly spans: Record<string, number>;
};

const partsOf = (message: unknown): readonly unknown[] =>
	match(message)
		.with(P.array(), (found): readonly unknown[] => found)
		.otherwise((found): readonly unknown[] => [found]);

export const effectEntryWrite = (entry: TStructuredEntry): void => {
	const parts = partsOf(entry.message);
	const text = String(A.head(parts) ?? "");
	const details = D.merge(entry.annotations, {
		fiberId: entry.fiberId,
		...(A.length(parts) > 1 ? { args: A.drop(parts, 1) } : {}),
		...(D.isEmpty(entry.spans) ? {} : { spans: entry.spans }),
		...(entry.cause === undefined ? {} : { cause: entry.cause }),
	});

	match(entry.level)
		.with(P.union(EFFECT_LEVEL.FATAL, EFFECT_LEVEL.ERROR), (): void =>
			logger.error(details, text),
		)
		.with(EFFECT_LEVEL.WARN, (): void => logger.warn(details, text))
		.with(P.union(EFFECT_LEVEL.DEBUG, EFFECT_LEVEL.TRACE), (): void =>
			logger.debug(details, text),
		)
		.otherwise((): void => logger.info(details, text));
};

export const effectLoggerLayer = Logger.layer([
	Logger.map(Logger.formatStructured, effectEntryWrite),
	Logger.tracerLogger,
]);
