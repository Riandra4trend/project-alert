import { ELIGIBILITY_SCOPE, REMOTE_TYPE } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	parseEligibility,
	parsePlaces,
} from "#/source/domain/normalization/location.ts";
import {
	detectRemoteType,
	remoteTypeWithFlag,
} from "#/source/domain/normalization/remote-type.ts";

describe("parsePlaces", () => {
	it("finds country names, aliases and ISO codes", (): void => {
		expect(parsePlaces("Canada,  UK,  USA").countries).toEqual(
			expect.arrayContaining(["CA", "GB", "US"]),
		);
		expect(parsePlaces("Remote (US)").countries).toEqual(["US"]);
		expect(parsePlaces("Deutschland").countries).toEqual(["DE"]);
		expect(parsePlaces("Espa\u00f1a").countries).toEqual(["ES"]);
	});

	it("reads flag emoji prefixes", (): void => {
		expect(
			parsePlaces("\u{1F1FA}\u{1F1F8} United States of America").countries,
		).toEqual(["US"]);
		expect(parsePlaces("\u{1F1E9}\u{1F1EA} Berlin").countries).toEqual(["DE"]);
	});

	it("ignores US state codes that collide with country codes", (): void => {
		expect(parsePlaces("San Francisco, CA").countries).toEqual([]);
		expect(parsePlaces("Indiana").countries).toEqual([]);
	});

	it("finds regions and prefers the longest phrase", (): void => {
		const places = parsePlaces("Asia Pacific or Latin America");
		expect(places.regions).toEqual(
			expect.arrayContaining(["apac", "latin_america"]),
		);
		expect(places.regions).not.toContain("asia");
	});
});

describe("parseEligibility", () => {
	it("treats worldwide and anywhere as worldwide", (): void => {
		expect(parseEligibility("Anywhere in the World")).toEqual({
			scope: ELIGIBILITY_SCOPE.WORLDWIDE,
			countries: [],
			regions: [],
			text: "Anywhere in the World",
		});
		expect(parseEligibility("Worldwide").scope).toBe(
			ELIGIBILITY_SCOPE.WORLDWIDE,
		);
	});

	it("restricts to parsed countries and regions", (): void => {
		expect(parseEligibility("USA Only")).toMatchObject({
			scope: ELIGIBILITY_SCOPE.RESTRICTED,
			countries: ["US"],
		});
		expect(parseEligibility("EMEA Only")).toMatchObject({
			scope: ELIGIBILITY_SCOPE.RESTRICTED,
			regions: ["emea"],
		});
		expect(parseEligibility("Remote - Americas").regions).toEqual(["americas"]);
	});

	it("lets an explicit only override a worldwide mention", (): void => {
		expect(parseEligibility("Anywhere, Europe only").scope).toBe(
			ELIGIBILITY_SCOPE.RESTRICTED,
		);
		expect(parseEligibility("Worldwide, preferably Europe").scope).toBe(
			ELIGIBILITY_SCOPE.WORLDWIDE,
		);
	});

	it("keeps the raw text and returns unknown when nothing parses", (): void => {
		expect(parseEligibility("Beirut Governorate")).toEqual({
			scope: ELIGIBILITY_SCOPE.UNKNOWN,
			countries: [],
			regions: [],
			text: "Beirut Governorate",
		});
		expect(parseEligibility("  ")).toMatchObject({
			scope: ELIGIBILITY_SCOPE.UNKNOWN,
			text: null,
		});
	});
});

describe("detectRemoteType", () => {
	it("classifies remote, hybrid, onsite and unknown", (): void => {
		expect(detectRemoteType(["Hybrid (Berlin)", "remote"])).toBe(
			REMOTE_TYPE.HYBRID,
		);
		expect(detectRemoteType(["REMOTE(Worldwide) or ONSITE"])).toBe(
			REMOTE_TYPE.REMOTE,
		);
		expect(detectRemoteType(["Onsite in Austin", null])).toBe(
			REMOTE_TYPE.ONSITE,
		);
		expect(detectRemoteType(["Hamburg"])).toBe(REMOTE_TYPE.UNKNOWN);
	});

	it("uses a source remote flag only when text says nothing", (): void => {
		expect(remoteTypeWithFlag(REMOTE_TYPE.UNKNOWN, true)).toBe(
			REMOTE_TYPE.REMOTE,
		);
		expect(remoteTypeWithFlag(REMOTE_TYPE.UNKNOWN, false)).toBe(
			REMOTE_TYPE.UNKNOWN,
		);
		expect(remoteTypeWithFlag(REMOTE_TYPE.HYBRID, true)).toBe(
			REMOTE_TYPE.HYBRID,
		);
	});
});
