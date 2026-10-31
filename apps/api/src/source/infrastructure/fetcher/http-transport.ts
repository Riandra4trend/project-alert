import { A } from "@mobily/ts-belt";

export type THttpRequest = {
	url: string;
	headers: Readonly<Record<string, string>>;
	signal: AbortSignal;
};

export type THttpResponse = {
	status: number;
	headers: Readonly<Record<string, string>>;
	body: AsyncIterable<Uint8Array> | null;
};

export type THttpTransport = (request: THttpRequest) => Promise<THttpResponse>;

export type TBodyRead = {
	text: string;
	bytes: number;
	truncated: boolean;
};

const REDIRECT_MANUAL = "manual";
const METHOD_GET = "GET";

export const httpTransportFetch: THttpTransport = async (request) => {
	const response = await fetch(request.url, {
		method: METHOD_GET,
		headers: request.headers,
		redirect: REDIRECT_MANUAL,
		signal: request.signal,
	});
	const headers: Record<string, string> = {};
	response.headers.forEach((value, name): void => {
		headers[name.toLowerCase()] = value;
	});

	return { status: response.status, headers, body: response.body };
};

export const bodyRead = async (
	body: AsyncIterable<Uint8Array> | null,
	maxBytes: number,
): Promise<TBodyRead> => {
	const chunks: Uint8Array[] = [];
	const state = { bytes: 0, truncated: false };

	for await (const chunk of body ?? []) {
		state.bytes += chunk.byteLength;
		if (state.bytes > maxBytes) {
			state.truncated = true;
			break;
		}
		chunks.push(chunk);
	}

	const joined = new Uint8Array(
		A.reduce(chunks, 0, (total, chunk): number => total + chunk.byteLength),
	);
	A.reduce(chunks, 0, (offset, chunk): number => {
		joined.set(chunk, offset);
		return offset + chunk.byteLength;
	});

	return {
		text: new TextDecoder().decode(joined),
		bytes: state.bytes,
		truncated: state.truncated,
	};
};
