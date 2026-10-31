import { usePermissions } from "@app/components/guard/use-permissions";
import { OPERATIONS_UI_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import {
	NOTIFICATION_STATUS,
	type TNotificationAdmin,
	type TNotificationAdminList,
	type TNotificationAdminListInput,
	type TNotificationStats,
} from "@app/schemas";
import {
	type UseMutationResult,
	type UseSuspenseQueryOptions,
	useSuspenseQuery,
} from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { orpc } from "#/libs/orpc/client.ts";
import { useProcedureMutation } from "#/libs/orpc/procedure-mutation.ts";
import { suspenseQueryOptionsFor } from "#/libs/orpc/procedure-query.ts";
import type {
	TClientErrors,
	TClientInputs,
	TClientOutputs,
} from "#/libs/orpc/types.ts";
import type { TListChange } from "#/libs/table/list-patch.ts";
import type { TFilterOption } from "#/routes/_authenticated/_components/filter-select.tsx";
import {
	definedCount,
	type TFilterPanel,
	useFilterPanel,
} from "#/routes/_authenticated/_hooks/use-filter-panel.ts";
import { enumOptions } from "#/routes/_authenticated/operations/_utils/enum-filter.ts";
import { notificationStatusLabel } from "#/routes/_authenticated/operations/_utils/notification-labels.ts";

type TNotificationIn = TClientInputs["notification"];
type TNotificationOut = TClientOutputs["notification"];
type TNotificationErr = TClientErrors["notification"];

const deliveriesRouteApi = getRouteApi(
	"/_authenticated/operations/deliveries/",
);

export const NOTIFICATION_STATUS_OPTIONS: readonly TFilterOption[] =
	enumOptions(NOTIFICATION_STATUS, notificationStatusLabel);

export const notificationListOptions = (
	input: TNotificationAdminListInput,
): UseSuspenseQueryOptions<
	TNotificationOut["adminList"],
	TNotificationErr["adminList"]
> => suspenseQueryOptionsFor(orpc.notification.adminList, input);

export const notificationStatsOptions = (): UseSuspenseQueryOptions<
	TNotificationOut["adminStats"],
	TNotificationErr["adminStats"]
> => suspenseQueryOptionsFor(orpc.notification.adminStats, undefined);

export const useNotificationStats = (): TNotificationStats =>
	useSuspenseQuery(notificationStatsOptions()).data;

export const useNotificationList = (): TNotificationAdminList =>
	useSuspenseQuery(notificationListOptions(deliveriesRouteApi.useSearch()))
		.data;

export const useNotificationListChange = (): TListChange<string> => {
	const navigate = deliveriesRouteApi.useNavigate();
	return (patch): void => {
		void navigate({
			search: (prev) => ({
				...prev,
				page: patch.page ?? prev.page,
				pageSize: patch.pageSize ?? prev.pageSize,
			}),
		});
	};
};

export type TDeliveryFilterValues = Pick<TNotificationAdminListInput, "status">;

export const useDeliveryFilters = (): TFilterPanel<TDeliveryFilterValues> => {
	const navigate = deliveriesRouteApi.useNavigate();
	const search = deliveriesRouteApi.useSearch();

	return useFilterPanel<TDeliveryFilterValues>({
		applied: { status: search.status },
		empty: { status: undefined },
		normalize: (values): TDeliveryFilterValues => values,
		count: (values): number => definedCount([values.status]),
		commit: (values): void =>
			void navigate({
				search: (prev) => ({ ...prev, ...values, page: 1 }),
			}),
	});
};

export const useNotificationRetry = (): UseMutationResult<
	TNotificationOut["adminRetry"],
	TNotificationErr["adminRetry"],
	TNotificationIn["adminRetry"]
> =>
	useProcedureMutation(orpc.notification.adminRetry, {
		message: OPERATIONS_UI_MESSAGE.RETRY_QUEUED,
		invalidates: [orpc.notification.key()],
	});

export type TDeliveryRetry = {
	visible: boolean;
	pending: boolean;
	onRetry: () => void;
};

export const useDeliveryRetry = (
	notification: TNotificationAdmin,
): TDeliveryRetry => {
	const retry = useNotificationRetry();
	const { canAll } = usePermissions();

	return {
		visible:
			notification.status === NOTIFICATION_STATUS.FAILED &&
			canAll([PERMISSION.NOTIFICATION_RETRY]),
		pending: retry.isPending,
		onRetry: (): void => retry.mutate({ id: notification.id }),
	};
};
