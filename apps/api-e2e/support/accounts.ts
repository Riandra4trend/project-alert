import { ROLE } from "@app/permissions";
import type { TUser, TUserCreateInput } from "@app/schemas";
import { apiJson } from "./api-fetch.ts";
import { signIn } from "./sign-in.ts";

const ACCOUNT_PASSWORD = "E2e-password-123";
const ACCOUNT_NAME = "E2E Account";

export type TAccount = {
	id: string;
	email: string;
	cookie: string;
};

export const uniqueSuffix = (): string => crypto.randomUUID().slice(0, 8);

export const accountCreate = async (
	adminCookie: string,
	label: string,
): Promise<TAccount> => {
	const input: TUserCreateInput = {
		name: ACCOUNT_NAME,
		email: `${label}-${uniqueSuffix()}@test.app`,
		password: ACCOUNT_PASSWORD,
		role: ROLE.VIEWER,
	};
	const created = await apiJson<TUser>({
		path: "/users",
		cookie: adminCookie,
		method: "POST",
		body: input,
	});
	const cookie = await signIn({
		email: input.email,
		password: input.password,
	});
	return { id: created.id, email: created.email, cookie };
};
