import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";
import { A } from "@mobily/ts-belt";
import { match } from "ts-pattern";

export type THostResolver = (hostname: string) => Promise<readonly string[]>;

const IP_FAMILY = {
	V4: "ipv4",
	V6: "ipv6",
} as const;

type TIpFamily = (typeof IP_FAMILY)[keyof typeof IP_FAMILY];

type TSubnet = readonly [string, number, TIpFamily];

const IP_VERSION_4 = 4;
const IP_VERSION_6 = 6;

const BLOCKED_SUBNETS: readonly TSubnet[] = [
	["0.0.0.0", 8, IP_FAMILY.V4],
	["10.0.0.0", 8, IP_FAMILY.V4],
	["100.64.0.0", 10, IP_FAMILY.V4],
	["127.0.0.0", 8, IP_FAMILY.V4],
	["169.254.0.0", 16, IP_FAMILY.V4],
	["172.16.0.0", 12, IP_FAMILY.V4],
	["192.0.0.0", 24, IP_FAMILY.V4],
	["192.0.2.0", 24, IP_FAMILY.V4],
	["192.88.99.0", 24, IP_FAMILY.V4],
	["192.168.0.0", 16, IP_FAMILY.V4],
	["198.18.0.0", 15, IP_FAMILY.V4],
	["198.51.100.0", 24, IP_FAMILY.V4],
	["203.0.113.0", 24, IP_FAMILY.V4],
	["224.0.0.0", 4, IP_FAMILY.V4],
	["240.0.0.0", 4, IP_FAMILY.V4],
	["::", 128, IP_FAMILY.V6],
	["::1", 128, IP_FAMILY.V6],
	["64:ff9b:1::", 48, IP_FAMILY.V6],
	["100::", 64, IP_FAMILY.V6],
	["2001::", 23, IP_FAMILY.V6],
	["2001:db8::", 32, IP_FAMILY.V6],
	["2002::", 16, IP_FAMILY.V6],
	["fc00::", 7, IP_FAMILY.V6],
	["fe80::", 10, IP_FAMILY.V6],
	["fec0::", 10, IP_FAMILY.V6],
	["ff00::", 8, IP_FAMILY.V6],
];

const blockList = A.reduce(
	BLOCKED_SUBNETS,
	new BlockList(),
	(list, [network, prefix, family]): BlockList => {
		list.addSubnet(network, prefix, family);
		return list;
	},
);

const BRACKETS = /^\[|\]$/g;

export const hostnameBare = (hostname: string): string =>
	hostname.replace(BRACKETS, "").toLowerCase();

export const addressIsBlocked = (address: string): boolean =>
	match(isIP(address))
		.with(IP_VERSION_4, (): boolean => blockList.check(address, IP_FAMILY.V4))
		.with(IP_VERSION_6, (): boolean => blockList.check(address, IP_FAMILY.V6))
		.otherwise((): boolean => true);

export const hostResolveDns: THostResolver = async (hostname) =>
	match(isIP(hostname))
		.with(IP_VERSION_4, IP_VERSION_6, (): readonly string[] => [hostname])
		.otherwise(async (): Promise<readonly string[]> => {
			const found = await lookup(hostname, { all: true, verbatim: true });
			return A.map(found, (entry): string => entry.address);
		});

export const hostIsAllowed = (
	hostname: string,
	allowedHosts: readonly string[],
): boolean =>
	A.some(
		allowedHosts,
		(allowed): boolean => allowed.toLowerCase() === hostnameBare(hostname),
	);
