import {
	CURRENCY,
	REMOTE_TYPE,
	type TCurrency,
	type TRemoteType,
} from "@app/schemas";

export type TDemoPlace = {
	location: string;
	eligibility: string | null;
	remote: TRemoteType;
	currency: TCurrency;
	pay: number;
	authorization: string | null;
};

const US_AUTHORIZATION = "Must be authorised to work in the United States";

export const DEMO_REMOTE_PLACE = {
	UNITED_STATES: {
		location: "Remote (United States)",
		eligibility: "United States only",
		remote: REMOTE_TYPE.REMOTE,
		currency: CURRENCY.USD,
		pay: 1,
		authorization: US_AUTHORIZATION,
	},
	NORTH_AMERICA: {
		location: "Remote (North America)",
		eligibility: "United States, Canada",
		remote: REMOTE_TYPE.REMOTE,
		currency: CURRENCY.USD,
		pay: 1,
		authorization: null,
	},
	WORLDWIDE: {
		location: "Remote",
		eligibility: "Worldwide",
		remote: REMOTE_TYPE.REMOTE,
		currency: CURRENCY.USD,
		pay: 0.9,
		authorization: null,
	},
	EUROPE: {
		location: "Remote (Europe)",
		eligibility: "Europe",
		remote: REMOTE_TYPE.REMOTE,
		currency: CURRENCY.EUR,
		pay: 0.75,
		authorization: "Must live in a European country",
	},
	EMEA: {
		location: "Remote (EMEA)",
		eligibility: "EMEA",
		remote: REMOTE_TYPE.REMOTE,
		currency: CURRENCY.EUR,
		pay: 0.7,
		authorization: null,
	},
	APAC: {
		location: "Remote (APAC)",
		eligibility: "APAC",
		remote: REMOTE_TYPE.REMOTE,
		currency: CURRENCY.USD,
		pay: 0.7,
		authorization: null,
	},
} as const satisfies Record<string, TDemoPlace>;

export const DEMO_JOB_PLACES: readonly TDemoPlace[] = [
	DEMO_REMOTE_PLACE.UNITED_STATES,
	DEMO_REMOTE_PLACE.NORTH_AMERICA,
	DEMO_REMOTE_PLACE.WORLDWIDE,
	DEMO_REMOTE_PLACE.EUROPE,
	DEMO_REMOTE_PLACE.EMEA,
	DEMO_REMOTE_PLACE.APAC,
	{
		location: "New York, United States",
		eligibility: null,
		remote: REMOTE_TYPE.ONSITE,
		currency: CURRENCY.USD,
		pay: 1.15,
		authorization: US_AUTHORIZATION,
	},
	{
		location: "Austin, United States",
		eligibility: null,
		remote: REMOTE_TYPE.HYBRID,
		currency: CURRENCY.USD,
		pay: 1,
		authorization: US_AUTHORIZATION,
	},
	{
		location: "Toronto, Canada",
		eligibility: null,
		remote: REMOTE_TYPE.HYBRID,
		currency: CURRENCY.CAD,
		pay: 1.2,
		authorization: "Must be authorised to work in Canada",
	},
	{
		location: "London, United Kingdom",
		eligibility: null,
		remote: REMOTE_TYPE.HYBRID,
		currency: CURRENCY.GBP,
		pay: 0.62,
		authorization: "Must have the right to work in the United Kingdom",
	},
	{
		location: "Berlin, Germany",
		eligibility: null,
		remote: REMOTE_TYPE.HYBRID,
		currency: CURRENCY.EUR,
		pay: 0.68,
		authorization: null,
	},
	{
		location: "Amsterdam, Netherlands",
		eligibility: null,
		remote: REMOTE_TYPE.HYBRID,
		currency: CURRENCY.EUR,
		pay: 0.72,
		authorization: null,
	},
	{
		location: "Sydney, Australia",
		eligibility: null,
		remote: REMOTE_TYPE.HYBRID,
		currency: CURRENCY.AUD,
		pay: 1.3,
		authorization: null,
	},
	{
		location: "Singapore",
		eligibility: null,
		remote: REMOTE_TYPE.ONSITE,
		currency: CURRENCY.SGD,
		pay: 1.15,
		authorization: null,
	},
];
