import { Schema } from "effect";

export const nullable = <TSchema extends Schema.Top>(
	schema: TSchema,
): Schema.optional<Schema.NullOr<TSchema>> =>
	Schema.optional(Schema.NullOr(schema));
