import { SOURCE_MESSAGE } from "@app/messages";
import { RUN_ERROR_KIND } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import { match, P } from "ts-pattern";
import { EFetch } from "#/source/domain/source-errors.ts";
import {
	HTTP_HEADER,
	type TFetchPolicy,
} from "#/source/infrastructure/fetcher/fetch-policy.ts";
import {
	bodyRead,
	type THttpTransport,
} from "#/source/infrastructure/fetcher/http-transport.ts";

export type TUsageCounter = {
	requests: number;
	bytes: number;
};

export type TExchangeResult = {
	status: number;
	url: string;
	headers: Readonly<Record<string, string>>;
	body: string;
};

export type TExchangeRequest = {
	url: URL;
	headers: Readonly<Record<string, string>>;
	maxBytes: number;
	guard: (url: URL) => Effect.Effect<void, EFetch>;
};

export type TExchangeDeps = {
	transport: THttpTransport;
	policy: TFetchPolicy;
	usage: TUsageCounter;
};

const REDIRECT_STATUSES: readonly number[] = [301, 302, 303, 307, 308];
const STATUS_OK_MIN = 200;
const STATUS_OK_MAX = 299;
const NO_BYTES = 0;
const EMPTY_BODY = "";

export const statusIsOk = (status: number): boolean =>
	status >= STATUS_OK_MIN && status <= STATUS_OK_MAX;

const fetchError = (
	kind: EFetch["kind"],
	url: string,
	status: number | null,
	message: string,
): EFetch => new EFetch({ kind, url, status, message });

const redirectTarget = (
	current: URL,
	status: number,
	location: string | undefined,
): URL | null =>
	match({ redirect: A.includes(REDIRECT_STATUSES, status), location })
		.with({ redirect: true, location: P.string }, (found): URL | null =>
			URL.canParse(found.location, current)
				? new URL(found.location, current)
				: null,
		)
		.otherwise((): null => null);

const hop = (
	request: TExchangeRequest,
	deps: TExchangeDeps,
	url: URL,
	redirects: number,
): Effect.Effect<TExchangeResult, EFetch> =>
	Effect.gen(function* () {
		const href = url.toString();
		deps.usage.requests += 1;

		const response = yield* Effect.tryPromise({
			try: (signal) =>
				deps.transport({ url: href, headers: request.headers, signal }),
			catch: (): EFetch =>
				fetchError(
					RUN_ERROR_KIND.NETWORK,
					href,
					null,
					SOURCE_MESSAGE.FETCH_NETWORK,
				),
		});
		const ok = statusIsOk(response.status);
		const read = yield* Effect.tryPromise({
			try: () => bodyRead(response.body, ok ? request.maxBytes : NO_BYTES),
			catch: (): EFetch =>
				fetchError(
					RUN_ERROR_KIND.NETWORK,
					href,
					response.status,
					SOURCE_MESSAGE.FETCH_NETWORK,
				),
		});
		deps.usage.bytes += ok ? read.bytes : NO_BYTES;

		if (ok && read.truncated) {
			return yield* fetchError(
				RUN_ERROR_KIND.HTTP,
				href,
				response.status,
				SOURCE_MESSAGE.FETCH_TOO_LARGE,
			);
		}

		const next = redirectTarget(
			url,
			response.status,
			response.headers[HTTP_HEADER.LOCATION],
		);

		if (next !== null && redirects >= deps.policy.maxRedirects) {
			return yield* fetchError(
				RUN_ERROR_KIND.HTTP,
				href,
				response.status,
				SOURCE_MESSAGE.FETCH_TOO_MANY_REDIRECTS,
			);
		}

		if (next !== null) {
			yield* request.guard(next);
			return yield* hop(request, deps, next, redirects + 1);
		}

		return {
			status: response.status,
			url: href,
			headers: response.headers,
			body: ok ? read.text : EMPTY_BODY,
		};
	});

export const httpExchange = (
	request: TExchangeRequest,
	deps: TExchangeDeps,
): Effect.Effect<TExchangeResult, EFetch> => hop(request, deps, request.url, 0);
