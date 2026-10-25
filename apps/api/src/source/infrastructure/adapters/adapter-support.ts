import { presentOnly } from "#/source/domain/normalization/present.ts";
import { A, D } from "@mobily/ts-belt";
import { SOURCE_MESSAGE } from "@app/messages";
import { Effect, Option, Schema } from "effect";
import { match, P } from "ts-pattern";
import type { TOpportunityDraft } from "#/opportunity/index.ts";
import { buildDraft } from "#/source/domain/normalization/draft-builder.ts";
import type { TDraftInput } from "#/source/domain/normalization/draft-input.ts";
import type {
	TAdapterContext,
	TFetchRequest,
} from "#/source/domain/source-adapter.ts";
import { EAdapterParse, type EFetch } from "#/source/domain/source-errors.ts";

export const HTTP_HEADER = {
	ACCEPT: "Accept",
	AUTHORIZATION: "Authorization",
	FREELANCER_OAUTH: "freelancer-oauth-v1",
} as const;

export const MEDIA_TYPE = {
	JSON: "application/json",
	RSS: "application/rss+xml, application/xml;q=0.9, */*;q=0.1",
} as const;

export const BEARER_PREFIX = "Bearer ";

export const JSON_HEADERS: Readonly<Record<string, string>> = {
	[HTTP_HEADER.ACCEPT]: MEDIA_TYPE.JSON,
};

export type EAdapterFailure = EFetch | EAdapterParse;

export type TMappedItems = {
	drafts: readonly TOpportunityDraft[];
	invalid: number;
};

export const EMPTY_MAPPED: TMappedItems = { drafts: [], invalid: 0 };

export const responseInvalid = (url: string): EAdapterParse =>
	new EAdapterParse({ url, message: SOURCE_MESSAGE.ADAPTER_RESPONSE_INVALID });

export const fetchText = (
	context: TAdapterContext,
	request: TFetchRequest,
): Effect.Effect<string, EFetch> =>
	Effect.map(context.fetch(request), (response): string => response.body);

export const fetchJson = <TValue>(
	context: TAdapterContext,
	request: TFetchRequest,
	schema: Schema.ConstraintDecoder<TValue>,
): Effect.Effect<TValue, EFetch | EAdapterParse> =>
	Effect.flatMap(
		context.fetch(request),
		(response): Effect.Effect<TValue, EAdapterParse> =>
			Effect.try({
				try: (): unknown => JSON.parse(response.body),
				catch: (): EAdapterParse => responseInvalid(request.url),
			}).pipe(
				Effect.flatMap(
					(body): Effect.Effect<TValue, EAdapterParse> =>
						Schema.decodeUnknownEffect(schema)(body).pipe(
							Effect.mapError(
								(): EAdapterParse => responseInvalid(request.url),
							),
						),
				),
			),
	);

export const mapItems = <TItem>(
	items: readonly unknown[],
	schema: Schema.ConstraintDecoder<TItem>,
	toInput: (item: TItem) => TDraftInput | null,
	now: Date,
): TMappedItems => {
	const decode = Schema.decodeUnknownOption(schema);
	const drafts = A.map(items, (item): TOpportunityDraft | null =>
		Option.match(decode(item), {
			onNone: (): TOpportunityDraft | null => null,
			onSome: (value): TOpportunityDraft | null => {
				const input = toInput(value);
				return input === null ? null : buildDraft(input, now);
			},
		}),
	);
	const valid = presentOnly(drafts);
	return { drafts: valid, invalid: A.length(items) - A.length(valid) };
};

export const settingNumber = (
	settings: Readonly<Record<string, unknown>>,
	key: string,
	fallback: number,
	max: number,
): number =>
	match(D.get(settings, key))
		.with(P.number.int().positive(), (value): number => Math.min(value, max))
		.otherwise((): number => Math.min(fallback, max));

export const settingStrings = (
	settings: Readonly<Record<string, unknown>>,
	key: string,
	fallback: readonly string[],
): readonly string[] =>
	match(D.get(settings, key))
		.with(P.array(P.string), (values): readonly string[] =>
			A.isEmpty(values) ? fallback : values,
		)
		.otherwise((): readonly string[] => fallback);

export const withQuery = (
	base: string,
	params: Readonly<Record<string, string | number | null>>,
): string => {
	const url = new URL(base);
	A.forEach(D.toPairs(params), ([key, value]): void => {
		match(value)
			.with(P.nullish, (): void => undefined)
			.otherwise((present): void => url.searchParams.set(key, String(present)));
	});
	return url.toString();
};

export const authHeaders = (
	name: string,
	value: string | null,
): Readonly<Record<string, string>> =>
	value === null
		? { [HTTP_HEADER.ACCEPT]: MEDIA_TYPE.JSON }
		: { [HTTP_HEADER.ACCEPT]: MEDIA_TYPE.JSON, [name]: value };
