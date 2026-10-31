import { activityModule } from "#/activity/index.ts";
import { authModule } from "#/auth/index.ts";
import { healthModule } from "#/health/index.ts";
import { matchingModule } from "#/matching/index.ts";
import { newsletterModule } from "#/newsletter/index.ts";
import { noteModule } from "#/note/index.ts";
import { notificationModule } from "#/notification/index.ts";
import { opportunityModule } from "#/opportunity/index.ts";
import { permissionModule } from "#/permission/index.ts";
import { profileModule } from "#/profile/index.ts";
import { roleModule } from "#/role/index.ts";
import { sourceModule } from "#/source/index.ts";
import { subscriptionModule } from "#/subscription/index.ts";
import { userModule } from "#/user/index.ts";
import { implementer } from "#/platform/orpc/implementer.ts";

const appRouter = implementer.router({
	health: healthModule.routerBuild(),
	me: authModule.routerBuild(),
	note: noteModule.routerBuild(),
	user: userModule.routerBuild(),
	role: roleModule.routerBuild(),
	permission: permissionModule.routerBuild(),
	activity: activityModule.routerBuild(),
	newsletter: newsletterModule.routerBuild(),
	opportunity: opportunityModule.routerBuild(),
	source: sourceModule.routerBuild(),
	profile: profileModule.routerBuild(),
	subscription: subscriptionModule.routerBuild(),
	match: matchingModule.routerBuild(),
	notification: notificationModule.routerBuild(),
});

export type TAppRouter = typeof appRouter;

export const routerBuild = (): TAppRouter => appRouter;
