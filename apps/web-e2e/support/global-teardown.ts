import { match, P } from "ts-pattern";
import { processTreeKill } from "./process-control.ts";

const globalTeardown = async (): Promise<void> => {
	const pid = process.env.__WEB_E2E_API_PID__;

	match(pid)
		.with(P.nullish, () => undefined)
		.otherwise((found) => {
			processTreeKill(Number(found));
		});
};

export default globalTeardown;
