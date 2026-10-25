import { Button } from "@app/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@app/components/ui/card";
import { Field } from "@app/components/ui/field";
import { Input } from "@app/components/ui/input";
import { Textarea } from "@app/components/ui/textarea";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import type { TPlan } from "@app/schemas";
import { Loader2 } from "lucide-react";
import type { FC, ReactElement } from "react";
import { ConfirmDialog } from "#/routes/_authenticated/_components/confirm-dialog.tsx";
import { NumberField } from "#/routes/_authenticated/operations/_components/number-field.tsx";
import { SwitchField } from "#/routes/_authenticated/operations/_components/toggle-field.tsx";
import { billingIntervalLabel } from "#/routes/_authenticated/operations/_utils/notification-labels.ts";
import { formatMoney } from "#/routes/_authenticated/operations/_utils/ops-format.ts";
import { PlanEntitlementFields } from "#/routes/_authenticated/operations/plans/_components/plan-entitlement-fields.tsx";
import { usePlanForm } from "#/routes/_authenticated/operations/plans/_hooks/use-plans.ts";

type TPlanFormProps = {
	plan: TPlan;
};

export const PlanForm: FC<TPlanFormProps> = (props): ReactElement => {
	const plan = usePlanForm(props.plan);
	const form = plan.form;
	const prefix = `plan-${props.plan.code}`;

	return (
		<form onSubmit={plan.onSubmit}>
			<Card>
				<CardHeader>
					<CardTitle>{props.plan.name}</CardTitle>
					<CardDescription>
						{M.PLAN_CODE}: <code>{props.plan.code}</code> · {M.PLAN_INTERVAL}:{" "}
						{billingIntervalLabel(props.plan.interval)} ·{" "}
						{formatMoney(props.plan.priceCents, props.plan.currency)}
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-6">
					<div className="grid gap-6 sm:grid-cols-2">
						<form.Field name="name">
							{(field) => (
								<Field
									id={`${prefix}-name`}
									label={M.FIELD_NAME}
									errors={field.state.meta.errors}
								>
									{(control): ReactElement => (
										<Input
											{...control}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(event) =>
												field.handleChange(event.target.value)
											}
										/>
									)}
								</Field>
							)}
						</form.Field>
						<form.Field name="active">
							{(field) => (
								<SwitchField
									id={`${prefix}-active`}
									label={M.FIELD_ACTIVE}
									checked={field.state.value}
									onChange={field.handleChange}
								/>
							)}
						</form.Field>
						<form.Field name="description">
							{(field) => (
								<Field
									id={`${prefix}-description`}
									label={M.FIELD_DESCRIPTION}
									errors={field.state.meta.errors}
									className="sm:col-span-2"
								>
									{(control): ReactElement => (
										<Textarea
											{...control}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(event) =>
												field.handleChange(event.target.value)
											}
										/>
									)}
								</Field>
							)}
						</form.Field>
						<form.Field name="priceCents">
							{(field) => (
								<NumberField
									id={`${prefix}-price`}
									label={M.FIELD_PRICE}
									min={0}
									value={field.state.value}
									errors={field.state.meta.errors}
									onBlur={field.handleBlur}
									onChange={(value) => field.handleChange(value ?? Number.NaN)}
								/>
							)}
						</form.Field>
						<form.Field name="trialDays">
							{(field) => (
								<NumberField
									id={`${prefix}-trial`}
									label={M.FIELD_TRIAL_DAYS}
									min={0}
									value={field.state.value}
									errors={field.state.meta.errors}
									onBlur={field.handleBlur}
									onChange={(value) => field.handleChange(value ?? Number.NaN)}
								/>
							)}
						</form.Field>
					</div>
					<h3 className="text-sm font-semibold">{M.ENTITLEMENTS_TITLE}</h3>
					<PlanEntitlementFields form={form} idPrefix={prefix} />
				</CardContent>
				<CardFooter className="justify-end border-t pt-6">
					<Button type="submit" disabled={plan.isPending}>
						{plan.isPending && <Loader2 className="animate-spin" />}
						{plan.isPending ? M.PLAN_SAVING : M.PLAN_SAVE}
					</Button>
				</CardFooter>
			</Card>
			<ConfirmDialog
				open={plan.confirm.open}
				title={M.PLAN_CONFIRM_TITLE}
				description={M.PLAN_CONFIRM_DESCRIPTION}
				onOpenChange={plan.confirm.onOpenChange}
				onConfirm={plan.confirm.onConfirm}
			/>
		</form>
	);
};
