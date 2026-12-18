"use client";

import Link from "next/link";
import { format, formatDuration, intervalToDuration } from "date-fns";
import {
  ActivityIcon,
  ArrowLeftIcon,
  ArrowUpRightIcon,
  BracesIcon,
  CalendarClockIcon,
  CheckCircle2Icon,
  CircleAlertIcon,
  Clock3Icon,
  FileTextIcon,
  FingerprintIcon,
  LoaderCircleIcon,
  WorkflowIcon,
} from "lucide-react";
import {
  EntityErrorView,
  EntityLoadingView,
} from "@/components/entity-components";
import { ExecutionStatusBadge } from "@/components/executions/execution-status";
import { buttonVariants } from "@/components/ui/button";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import { useSuspenseGetOneExecution } from "@/hooks/executions/use-executions";
import { cn } from "@/lib/utils";

function timestamp(value: Date | string) {
  return format(new Date(value), "PPpp");
}

export default function ExecutionDetail({ id }: { id: string }) {
  const { data: execution } = useSuspenseGetOneExecution(id);
  const duration = execution.completedAt
    ? formatDuration(
        intervalToDuration({
          start: new Date(execution.startedAt),
          end: new Date(execution.completedAt),
        }),
      ) || "Less than a second"
    : null;
  const hasOutput = execution.output !== null && execution.output !== undefined;
  const output = hasOutput
    ? typeof execution.output === "string"
      ? execution.output
      : JSON.stringify(execution.output, null, 2)
    : null;
  const StatusIcon =
    execution.status === "SUCCESS"
      ? CheckCircle2Icon
      : execution.status === "FAILED"
        ? CircleAlertIcon
        : execution.status === "RUNNING"
          ? LoaderCircleIcon
          : Clock3Icon;
  const statusMessage =
    execution.status === "SUCCESS"
      ? "Workflow completed successfully"
      : execution.status === "FAILED"
        ? "Workflow execution failed"
        : execution.status === "RUNNING"
          ? "Workflow is running"
          : "Waiting to start";

  return (
    <div className="flex min-w-0 flex-col gap-6 p-4 md:p-6 lg:p-8">
      <div>
        <Link
          href="/executions"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeftIcon data-icon="inline-start" /> Executions
        </Link>
      </div>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div
            className={cn(
              "flex size-11 shrink-0 items-center justify-center bg-muted text-muted-foreground",
              execution.status === "SUCCESS" &&
                "bg-execution-success text-execution-success-foreground",
              execution.status === "FAILED" &&
                "bg-execution-error text-execution-error-foreground",
            )}
          >
            <StatusIcon className="size-5" aria-hidden="true" />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">
                Execution details
              </h1>
              <ExecutionStatusBadge status={execution.status} />
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {execution.workflow.name}
            </p>
          </div>
        </div>
        <Link
          href={`/workflows/${execution.workflow.id}`}
          className={buttonVariants({ variant: "outline" })}
        >
          Open workflow <ArrowUpRightIcon data-icon="inline-end" />
        </Link>
      </header>

      <div className="grid min-w-0 gap-3 bg-muted/50 p-4 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryItem icon={ActivityIcon} label="Status" value={statusMessage} />
        <SummaryItem
          icon={CalendarClockIcon}
          label="Started"
          value={timestamp(execution.startedAt)}
        />
        <SummaryItem
          icon={Clock3Icon}
          label="Duration"
          value={
            duration ??
            (execution.status === "RUNNING" ? "In progress" : "Not available")
          }
        />
      </div>

      <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(220px,0.85fr)_minmax(0,2fr)] lg:gap-10">
        <aside
          aria-labelledby="execution-info"
          className="flex min-w-0 flex-col gap-6"
        >
          <h2 id="execution-info" className="text-sm font-semibold">
            Execution details
          </h2>
          <DetailGroup icon={WorkflowIcon} title="Workflow">
            <Detail label="Name" value={execution.workflow.name} />
            {execution.workflow.description && (
              <Detail
                label="Description"
                value={execution.workflow.description}
              />
            )}
            <Detail
              label="Completed"
              value={
                execution.completedAt
                  ? timestamp(execution.completedAt)
                  : "Not completed"
              }
            />
          </DetailGroup>
          <DetailGroup icon={FingerprintIcon} title="Identifiers">
            <Detail label="Execution ID" value={execution.executionId} mono />
            <Detail label="Record ID" value={execution.id} mono />
            <Detail label="Event ID" value={execution.inngestEventId} mono />
          </DetailGroup>
        </aside>

        <section
          aria-labelledby="execution-result"
          className="flex min-w-0 flex-col gap-5"
        >
          <div>
            <h2 id="execution-result" className="text-sm font-semibold">
              Result
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Inspect the output and any error details from this execution.
            </p>
          </div>
          {execution.status === "SUCCESS" && (
            <div className="flex items-center gap-2 bg-execution-success px-4 py-3 text-sm text-execution-success-foreground">
              <CheckCircle2Icon
                className="size-4 shrink-0"
                aria-hidden="true"
              />
              {statusMessage}.
            </div>
          )}
          {(execution.status === "FAILED" || execution.error) && (
            <ResultBlock
              title="Error message"
              value={execution.error || "No error message was recorded."}
              tone="error"
            />
          )}
          {execution.errorStack && (
            <ResultBlock
              title="Error stack"
              value={execution.errorStack}
              tone="error"
            />
          )}
          {(execution.status === "RUNNING" ||
            execution.status === "INITIAL") && (
            <div className="flex items-center gap-2 bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
              <StatusIcon className="size-4 shrink-0" aria-hidden="true" />
              {statusMessage}.
            </div>
          )}
          {output !== null ? (
            <ResultBlock
              title={
                execution.status === "SUCCESS" ? "Output" : "Partial output"
              }
              value={output}
              tone={execution.status === "SUCCESS" ? "success" : "neutral"}
              isJson={typeof execution.output !== "string"}
            />
          ) : (
            <div className="flex items-center gap-2 bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
              <FileTextIcon className="size-4 shrink-0" aria-hidden="true" />
              No output recorded.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function SummaryItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof ActivityIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 px-1 py-1">
      <Icon
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="break-words text-sm font-medium">{value}</span>
      </div>
    </div>
  );
}

function DetailGroup({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof ActivityIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-4 bg-muted/40 p-4">
      <h3 className="flex items-center gap-2 text-sm font-medium">
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
        {title}
      </h3>
      <dl className="flex min-w-0 flex-col gap-4">{children}</dl>
    </div>
  );
}

function Detail({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "break-words text-sm [overflow-wrap:anywhere]",
          mono && "font-mono text-xs",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function ResultBlock({
  title,
  value,
  tone,
  isJson,
}: {
  title: string;
  value: string;
  tone: "success" | "error" | "neutral";
  isJson?: boolean;
}) {
  return (
    <CodeBlock
      size="sm"
      className={cn(
        "border-0",
        tone === "success" &&
          "bg-execution-success text-execution-success-foreground",
        tone === "error" &&
          "bg-execution-error text-execution-error-foreground",
        tone === "neutral" && "bg-muted text-foreground",
      )}
    >
      <CodeBlockHeader className="border-b border-current/10 px-4 py-3">
        <CodeBlockTitle className="flex items-center gap-2 text-current">
          {isJson ? (
            <BracesIcon aria-hidden="true" />
          ) : (
            <FileTextIcon aria-hidden="true" />
          )}
          {title}
        </CodeBlockTitle>
        {isJson && <span className="text-xs opacity-70">JSON</span>}
        <CodeBlockActions>
          <CodeBlockCopyButton
            value={value}
            aria-label={`Copy ${title.toLowerCase()}`}
          />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent
        lineNumbers
        wrap
        className="max-h-112 px-4 py-4 text-xs leading-relaxed"
        aria-label={title}
      >
        {value}
      </CodeBlockContent>
    </CodeBlock>
  );
}

export function ExecutionLoadingView() {
  return <EntityLoadingView entity="execution" />;
}
export function ExecutionErrorView() {
  return (
    <EntityErrorView
      entity="execution"
      message="An error occurred while fetching this execution."
    />
  );
}
