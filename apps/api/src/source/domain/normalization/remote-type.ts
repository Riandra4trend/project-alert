import { presentOnly } from "#/source/domain/normalization/present.ts";
import { A } from "@mobily/ts-belt";
import { REMOTE_TYPE, type TRemoteType } from "@app/schemas";
import { match } from "ts-pattern";

const HYBRID = /\bhybrid\b/i;
const REMOTE =
	/\b(remote|remotely|work from home|work from anywhere|wfh|telecommut\w*|distributed team|fully distributed|anywhere in the world)\b/i;
const ONSITE =
	/\b(on-?site|in-?office|in office|in-person|in person|office-based|vor ort)\b/i;
const SEPARATOR = " | ";

export const detectRemoteType = (
	texts: readonly (string | null)[],
): TRemoteType => {
	const joined = A.join(presentOnly(texts), SEPARATOR);
	return match(joined)
		.when(
			(text): boolean => HYBRID.test(text),
			(): TRemoteType => REMOTE_TYPE.HYBRID,
		)
		.when(
			(text): boolean => REMOTE.test(text),
			(): TRemoteType => REMOTE_TYPE.REMOTE,
		)
		.when(
			(text): boolean => ONSITE.test(text),
			(): TRemoteType => REMOTE_TYPE.ONSITE,
		)
		.otherwise((): TRemoteType => REMOTE_TYPE.UNKNOWN);
};

export const remoteTypeWithFlag = (
	detected: TRemoteType,
	remoteFlag: boolean,
): TRemoteType =>
	detected === REMOTE_TYPE.UNKNOWN && remoteFlag
		? REMOTE_TYPE.REMOTE
		: detected;
