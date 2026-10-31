import { RUN_ERROR_KIND, type TRunErrorKind } from "@app/schemas";
import { Schema } from "effect";

export const SOURCE_ERROR_TAG = {
	FETCH: "EFetch",
	ADAPTER_PARSE: "EAdapterParse",
} as const;

export const FETCH_ERROR_KINDS = [
	RUN_ERROR_KIND.NETWORK,
	RUN_ERROR_KIND.TIMEOUT,
	RUN_ERROR_KIND.HTTP,
	RUN_ERROR_KIND.BLOCKED,
	RUN_ERROR_KIND.ROBOTS,
	RUN_ERROR_KIND.CONFIG,
] as const satisfies readonly TRunErrorKind[];

export class EFetch extends Schema.TaggedError<EFetch>()(
	SOURCE_ERROR_TAG.FETCH,
	{
		kind: Schema.Literals(FETCH_ERROR_KINDS),
		url: Schema.String,
		status: Schema.NullOr(Schema.Number),
		message: Schema.String,
	},
) {}

export class EAdapterParse extends Schema.TaggedError<EAdapterParse>()(
	SOURCE_ERROR_TAG.ADAPTER_PARSE,
	{
		url: Schema.String,
		message: Schema.String,
	},
) {}
