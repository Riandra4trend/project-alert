import { Guard } from "@app/components/guard/guard";
import { Button } from "@app/components/ui/button";
import { DASHBOARD_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import { Link } from "@tanstack/react-router";
import { Activity } from "lucide-react";
import type { FC, ReactElement } from "react";
import { DashboardCard } from "#/routes/_authenticated/dashboard/_components/dashboard-card.tsx";

export const OperationsCard: FC = (): ReactElement => (
	<Guard permissions={[PERMISSION.SOURCE_READ]}>
		<DashboardCard title={DASHBOARD_MESSAGE.OPERATIONS} icon={Activity}>
			<p className="text-sm text-muted-foreground">
				{DASHBOARD_MESSAGE.OPERATIONS_DESCRIPTION}
			</p>
			<Button asChild size="sm" variant="outline" className="self-start">
				<Link to="/operations">{DASHBOARD_MESSAGE.OPEN_OPERATIONS}</Link>
			</Button>
		</DashboardCard>
	</Guard>
);
