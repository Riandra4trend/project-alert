import { A } from "@mobily/ts-belt";

const WEB_PROTOCOLS: readonly string[] = ["http:", "https:"];
const TRACKING_PREFIX = "utm_";
const TRACKING_PARAMS: readonly string[] = [
	"fbclid",
	"gclid",
	"dclid",
	"msclkid",
	"yclid",
	"igshid",
	"mc_cid",
	"mc_eid",
	"_hsenc",
	"_hsmi",
	"mkt_tok",
];
const EMPTY = "";

const parseWebUrl = (value: string): URL | null => {
	try {
		const url = new URL(value.trim());
		return A.includes(WEB_PROTOCOLS, url.protocol) ? url : null;
	} catch {
		return null;
	}
};

export const isWebUrl = (value: string): boolean => parseWebUrl(value) !== null;

const isTrackingParam = (key: string): boolean => {
	const lower = key.toLowerCase();
	return (
		lower.startsWith(TRACKING_PREFIX) || A.includes(TRACKING_PARAMS, lower)
	);
};

const stripTracking = (url: URL): string => {
	const tracking = A.filter(
		Array.from(url.searchParams.keys()),
		isTrackingParam,
	);
	A.forEach(A.uniq(tracking), (key): void => url.searchParams.delete(key));
	url.hash = EMPTY;
	url.hostname = url.hostname.toLowerCase();
	return url.toString();
};

export const canonicalUrl = (value: string): string | null => {
	const url = parseWebUrl(value);
	return url === null ? null : stripTracking(url);
};
