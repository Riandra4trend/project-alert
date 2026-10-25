import { A, D } from "@mobily/ts-belt";
import { fixture } from "#/source/infrastructure/adapters/adapter-test-support.ts";
import { hnItemUrl } from "#/source/infrastructure/adapters/hn-thread.ts";

export const HN_USER_URL =
	"https://hacker-news.firebaseio.com/v0/user/whoishiring.json";

type THnFixtureItem = {
	id: number;
};

const itemRoutes = (name: string): Readonly<Record<string, string>> => {
	const items = JSON.parse(fixture(name)) as readonly THnFixtureItem[];
	return D.fromPairs(
		A.map(items, (item): readonly [string, string] => [
			hnItemUrl(item.id),
			JSON.stringify(item),
		]),
	);
};

const singleRoute = (name: string): Readonly<Record<string, string>> => {
	const item = JSON.parse(fixture(name)) as THnFixtureItem;
	return { [hnItemUrl(item.id)]: JSON.stringify(item) };
};

export const hnRoutes = (): Readonly<Record<string, string>> => ({
	[HN_USER_URL]: fixture("hn-user.json"),
	...singleRoute("hn-whoishiring-thread.json"),
	...singleRoute("hn-wants-thread.json"),
	...singleRoute("hn-whoishiring-september-thread.json"),
	...singleRoute("hn-freelancer-thread.json"),
	...itemRoutes("hn-whoishiring-comments.json"),
	...itemRoutes("hn-freelancer-comments.json"),
});
