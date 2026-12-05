export type TLlmHttpRequest = {
	url: string;
	headers: Readonly<Record<string, string>>;
	body: string;
	signal: AbortSignal;
};

export type TLlmHttpResponse = {
	status: number;
	body: string;
};

export type TLlmTransport = (
	request: TLlmHttpRequest,
) => Promise<TLlmHttpResponse>;

const METHOD_POST = "POST";

export const llmTransportFetch: TLlmTransport = async (request) => {
	const response = await fetch(request.url, {
		method: METHOD_POST,
		headers: request.headers,
		body: request.body,
		signal: request.signal,
	});

	return { status: response.status, body: await response.text() };
};
