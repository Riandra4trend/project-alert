import { nullable } from "#/source/infrastructure/adapters/schema-fields.ts";
import { presentOnly } from "#/source/domain/normalization/present.ts";
import { A } from "@mobily/ts-belt";
import { Effect, Schema } from "effect";
import { XMLParser } from "fast-xml-parser";
import { parseCompensationText } from "#/source/domain/normalization/compensation-text.ts";
import {
	DESCRIPTION_FORMAT,
	DRAFT_INPUT_DEFAULTS,
	type TDraftInput,
} from "#/source/domain/normalization/draft-input.ts";
import { classifyOpportunityType } from "#/source/domain/normalization/employment.ts";
import { parseEligibility } from "#/source/domain/normalization/location.ts";
import { detectRemoteType } from "#/source/domain/normalization/remote-type.ts";
import type {
	TAdapterContext,
	TAdapterOutput,
	TSourceAdapter,
} from "#/source/domain/source-adapter.ts";
import type { EAdapterParse } from "#/source/domain/source-errors.ts";
import {
	ADAPTER_SETTING,
	SOURCE_ADAPTER_KEY,
} from "#/source/infrastructure/adapters/adapter-keys.ts";
import {
	type EAdapterFailure,
	fetchText,
	HTTP_HEADER,
	MEDIA_TYPE,
	mapItems,
	responseInvalid,
	settingStrings,
} from "#/source/infrastructure/adapters/adapter-support.ts";
import {
	collectPages,
	type TPageResult,
} from "#/source/infrastructure/adapters/paged-collect.ts";

export const WWR_DEFAULT_FEED = "https://weworkremotely.com/remote-jobs.rss";
const WWR_HOST = "weworkremotely.com";
const TITLE_SEPARATOR = ": ";
const ITEM_TAG = "item";
const REMOTE_BY_DEFINITION = "remote";

const xmlParser = new XMLParser({
	ignoreAttributes: true,
	parseTagValue: false,
	trimValues: true,
	isArray: (name: string): boolean => name === ITEM_TAG,
});

const Text = nullable(Schema.String);

const WwrItem = Schema.Struct({
	title: Schema.String,
	region: Text,
	country: Text,
	category: Text,
	type: Text,
	description: Text,
	pubDate: Text,
	expires_at: Text,
	guid: Schema.String,
	link: Text,
});

type TWwrItem = typeof WwrItem.Type;

const WwrFeed = Schema.Struct({
	rss: Schema.Struct({
		channel: Schema.Struct({
			item: Schema.optionalKey(Schema.Array(Schema.Unknown)),
		}),
	}),
});

type TWwrFeed = typeof WwrFeed.Type;

const decodeFeed = Schema.decodeUnknownEffect(WwrFeed);

const splitTitle = (raw: string): readonly [string | null, string] => {
	const index = raw.indexOf(TITLE_SEPARATOR);
	return index > 0
		? [
				raw.slice(0, index).trim(),
				raw.slice(index + TITLE_SEPARATOR.length).trim(),
			]
		: [null, raw.trim()];
};

const blankToNull = (value: string | null | undefined): string | null =>
	value?.trim() || null;

const toInput = (item: TWwrItem, sourceId: string): TDraftInput => {
	const [company, title] = splitTitle(item.title);
	const region = blankToNull(item.region);
	const type = blankToNull(item.type);
	const labels = presentOnly([type, title]);
	return {
		...DRAFT_INPUT_DEFAULTS,
		type: classifyOpportunityType(labels),
		sourceId,
		sourceOpportunityId: item.guid,
		listingUrl: blankToNull(item.link) ?? item.guid,
		applyUrl: blankToNull(item.link) ?? item.guid,
		title,
		description: item.description ?? "",
		descriptionFormat: DESCRIPTION_FORMAT.HTML,
		organizationName: company,
		publishedAt: item.pubDate ?? null,
		deadline: item.expires_at ?? null,
		locationText: blankToNull(item.country),
		eligibility: parseEligibility(region),
		remoteType: detectRemoteType([REMOTE_BY_DEFINITION, region]),
		categoryHints: presentOnly([blankToNull(item.category)]),
		employmentLabels: presentOnly([type]),
		compensation: parseCompensationText(null),
		sourceMetadata: { category: blankToNull(item.category), type },
	};
};

const loadFeed = (
	context: TAdapterContext,
	feeds: readonly string[],
	index: number,
): Effect.Effect<TPageResult<number>, EAdapterFailure> => {
	const url = feeds[index] ?? WWR_DEFAULT_FEED;
	return fetchText(context, {
		url,
		headers: { [HTTP_HEADER.ACCEPT]: MEDIA_TYPE.RSS },
	}).pipe(
		Effect.flatMap(
			(body): Effect.Effect<unknown, EAdapterParse> =>
				Effect.try({
					try: (): unknown => xmlParser.parse(body),
					catch: (): EAdapterParse => responseInvalid(url),
				}),
		),
		Effect.flatMap(
			(parsed): Effect.Effect<TWwrFeed, EAdapterParse> =>
				Effect.mapError(
					decodeFeed(parsed),
					(): EAdapterParse => responseInvalid(url),
				),
		),
		Effect.map(
			(feed): TPageResult<number> => ({
				mapped: mapItems(
					feed.rss.channel.item ?? [],
					WwrItem,
					(item): TDraftInput => toInput(item, context.config.sourceId),
					context.now,
				),
				next: index + 1 < A.length(feeds) ? index + 1 : null,
			}),
		),
	);
};

export const weWorkRemotelyAdapter: TSourceAdapter = {
	key: SOURCE_ADAPTER_KEY.WEWORKREMOTELY,
	allowedHosts: [WWR_HOST],
	credential: null,
	collect: (context): Effect.Effect<TAdapterOutput, EAdapterFailure> => {
		const feeds = settingStrings(
			context.config.settings,
			ADAPTER_SETTING.FEEDS,
			[WWR_DEFAULT_FEED],
		);
		return collectPages(
			context,
			0,
			(index): Effect.Effect<TPageResult<number>, EAdapterFailure> =>
				loadFeed(context, feeds, index),
		);
	},
};
