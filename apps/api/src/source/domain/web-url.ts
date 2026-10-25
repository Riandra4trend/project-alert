import { A } from "@mobily/ts-belt";

export const URL_PROTOCOL = {
	HTTP: "http:",
	HTTPS: "https:",
} as const;

const HTTP_PROTOCOLS: readonly string[] = [
	URL_PROTOCOL.HTTP,
	URL_PROTOCOL.HTTPS,
];

export const urlParse = (value: string): URL | null =>
	URL.canParse(value) ? new URL(value) : null;

export const isHttpProtocol = (protocol: string): boolean =>
	A.includes(HTTP_PROTOCOLS, protocol);

export const isHttpUrl = (value: string, maxLength: number): boolean => {
	const parsed = value.length <= maxLength ? urlParse(value) : null;
	return parsed !== null && isHttpProtocol(parsed.protocol);
};
