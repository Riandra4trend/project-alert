import { A } from "@mobily/ts-belt";
import {
	DATA_QUALITY,
	QUALITY_ISSUE,
	type TDataQuality,
	type TQualityIssue,
} from "@app/schemas";
import { match } from "ts-pattern";

const SUSPECT_ISSUES: readonly TQualityIssue[] = [
	QUALITY_ISSUE.FUTURE_PUBLISHED_AT,
	QUALITY_ISSUE.COMPENSATION_IMPLAUSIBLE,
	QUALITY_ISSUE.APPLY_URL_INVALID,
];

export const assessQuality = (issues: readonly TQualityIssue[]): TDataQuality =>
	match(issues)
		.when(
			(list): boolean =>
				A.some(list, (issue): boolean => A.includes(SUSPECT_ISSUES, issue)),
			(): TDataQuality => DATA_QUALITY.SUSPECT,
		)
		.when(A.isEmpty, (): TDataQuality => DATA_QUALITY.COMPLETE)
		.otherwise((): TDataQuality => DATA_QUALITY.PARTIAL);
