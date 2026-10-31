import { nullable } from "#/source/infrastructure/adapters/schema-fields.ts";
import { A } from "@mobily/ts-belt";
import { Effect, Schema } from "effect";
import type { TAdapterContext } from "#/source/domain/source-adapter.ts";
import { ADAPTER_SETTING } from "#/source/infrastructure/adapters/adapter-keys.ts";
import {
	type EAdapterFailure,
	fetchJson,
	JSON_HEADERS,
	settingNumber,
} from "#/source/infrastructure/adapters/adapter-support.ts";

export const HN_API_HOST = "hacker-news.firebaseio.com";
const HN_API_BASE = "https://hacker-news.firebaseio.com/v0/";
const HN_USER_PATH = "user/whoishiring.json";
const HN_ITEM_PATH = "item/";
const JSON_SUFFIX = ".json";
export const HN_ITEM_URL = "https://news.ycombinator.com/item?id=";
const MAX_THREAD_AGE_DAYS_DEFAULT = 45;
const MAX_THREAD_AGE_DAYS_LIMIT = 400;
const DISCOVERY_SCAN_MAX = 12;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MS_PER_SECOND = 1000;

export const HnItem = Schema.Struct({
	id: Schema.Number,
	type: nullable(Schema.String),
	title: nullable(Schema.String),
	text: nullable(Schema.String),
	time: nullable(Schema.Number),
	parent: nullable(Schema.Number),
	kids: nullable(Schema.Array(Schema.Number)),
	deleted: nullable(Schema.Boolean),
	dead: nullable(Schema.Boolean),
});

export type THnItem = typeof HnItem.Type;

const HnUser = Schema.Struct({
	submitted: nullable(Schema.Array(Schema.Number)),
});

const NullableItem = Schema.NullOr(HnItem);

export const hnItemUrl = (id: number): string =>
	HN_API_BASE + HN_ITEM_PATH + String(id) + JSON_SUFFIX;

export const fetchHnItem = (
	context: TAdapterContext,
	id: number,
): Effect.Effect<THnItem | null, EAdapterFailure> =>
	fetchJson(
		context,
		{ url: hnItemUrl(id), headers: JSON_HEADERS },
		NullableItem,
	);

export const findThread = Effect.fnUntraced(function* (
	context: TAdapterContext,
	title: RegExp,
): Effect.fn.Return<THnItem | null, EAdapterFailure> {
	const maxAgeDays = settingNumber(
		context.config.settings,
		ADAPTER_SETTING.MAX_THREAD_AGE_DAYS,
		MAX_THREAD_AGE_DAYS_DEFAULT,
		MAX_THREAD_AGE_DAYS_LIMIT,
	);
	const cutoff = context.now.getTime() - maxAgeDays * MS_PER_DAY;
	const user = yield* fetchJson(
		context,
		{ url: HN_API_BASE + HN_USER_PATH, headers: JSON_HEADERS },
		HnUser,
	);
	const candidates = A.take(
		A.sort(user.submitted ?? [], (left, right): number => right - left),
		DISCOVERY_SCAN_MAX,
	);
	for (const id of candidates) {
		const item = yield* fetchHnItem(context, id);
		const postedAt = (item?.time ?? 0) * MS_PER_SECOND;
		if (
			item !== null &&
			item.time !== null &&
			item.time !== undefined &&
			postedAt < cutoff
		) {
			return null;
		}
		if (
			item !== null &&
			item.deleted !== true &&
			title.test(item.title ?? "")
		) {
			return item;
		}
	}
	return null;
});
