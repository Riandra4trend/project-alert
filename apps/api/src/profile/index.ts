import { careerProfileRepoLayer } from "#/profile/infrastructure/career-profile-repository.ts";
import { profileRouterBuild } from "#/profile/presentation/profile-router.ts";

const profileLayer = careerProfileRepoLayer;

export const profileModule: {
	layer: typeof profileLayer;
	routerBuild: typeof profileRouterBuild;
} = {
	layer: profileLayer,
	routerBuild: profileRouterBuild,
};
