import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@app/components/ui/card";
import { NOT_SET, orDash } from "@app/format";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import type { TSource } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement, ReactNode } from "react";
import { configEntries } from "#/routes/_authenticated/operations/_utils/config-entries.ts";
import {
	accessMethodLabel,
	credentialLabel,
} from "#/routes/_authenticated/operations/_utils/source-labels.ts";

type TSourceAdapterCardProps = {
	source: TSource;
};

type TRowProps = {
	label: string;
	children: ReactNode;
};

const Row: FC<TRowProps> = (props): ReactElement => (
	<div className="grid gap-1 sm:grid-cols-[12rem_1fr]">
		<dt className="text-sm text-muted-foreground">{props.label}</dt>
		<dd className="text-sm break-all">{props.children}</dd>
	</div>
);

type TExternalLinkProps = {
	href: string | null;
};

const ExternalLink: FC<TExternalLinkProps> = (props): ReactElement =>
	props.href === null ? (
		<span>{NOT_SET}</span>
	) : (
		<a
			href={props.href}
			target="_blank"
			rel="noreferrer noopener"
			className="text-primary hover:underline"
		>
			{props.href}
		</a>
	);

export const SourceAdapterCard: FC<TSourceAdapterCardProps> = (
	props,
): ReactElement => (
	<Card>
		<CardHeader>
			<CardTitle>{M.ADAPTER_TITLE}</CardTitle>
			<CardDescription>{M.ADAPTER_DESCRIPTION}</CardDescription>
		</CardHeader>
		<CardContent>
			<dl className="flex flex-col gap-3">
				<Row label={M.ADAPTER_NAME}>
					<code>{props.source.adapter}</code>
				</Row>
				<Row label={M.COLUMN_ACCESS}>
					{accessMethodLabel(props.source.accessMethod)}
				</Row>
				<Row label={M.COLUMN_CREDENTIALS}>{credentialLabel(props.source)}</Row>
				<Row label={M.WEBSITE}>
					<ExternalLink href={props.source.websiteUrl} />
				</Row>
				<Row label={M.LISTING_URL}>
					<ExternalLink href={props.source.listingUrl} />
				</Row>
				<Row label={M.TERMS_URL}>
					<ExternalLink href={props.source.termsUrl} />
				</Row>
				<Row label={M.ATTRIBUTION}>{orDash(props.source.attribution)}</Row>
				{A.isEmpty(configEntries(props.source.config)) ? (
					<Row label={M.ADAPTER_TITLE}>{M.CONFIG_EMPTY}</Row>
				) : (
					A.map(configEntries(props.source.config), (entry) => (
						<Row key={entry.key} label={entry.key}>
							<code className="text-xs">{entry.value}</code>
						</Row>
					))
				)}
			</dl>
		</CardContent>
	</Card>
);
