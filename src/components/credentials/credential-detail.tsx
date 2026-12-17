"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { ArrowLeftIcon, Trash2Icon, WorkflowIcon } from "lucide-react";
import { CredentialForm } from "@/components/credentials/credential-form";
import { nodeMetadata } from "@/components/nodes/node-metadata";
import {
  EntityErrorView,
  EntityLoadingView,
} from "@/components/entity-components";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  useRemoveCredential,
  useSuspenseGetOneCredential,
  useUpdateCredential,
} from "@/hooks/credentials/use-credentials";
import { useUpgradeModel } from "@/hooks/use-upgradeModel";

export default function CredentialDetail({
  credentialId,
}: {
  credentialId: string;
}) {
  const { data } = useSuspenseGetOneCredential(credentialId);
  const credential = data.credential;
  const update = useUpdateCredential();
  const remove = useRemoveCredential();
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { handlerError, modal } = useUpgradeModel();

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 lg:p-8">
      {modal}
      <div>
        <Link
          href="/credentials"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeftIcon data-icon="inline-start" /> Credentials
        </Link>
      </div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight">
            {credential.name}
          </h1>
          <p className="text-xs text-muted-foreground">
            Manage your credential details.
          </p>
        </div>
        <Button
          variant="destructive"
          onClick={() => setDeleteOpen(true)}
          disabled={update.isPending}
        >
          <Trash2Icon data-icon="inline-start" /> Delete credential
        </Button>
      </div>
      <div className="grid min-w-0 gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
        <section
          aria-labelledby="credential-details"
          className="flex min-w-0 max-w-2xl flex-col gap-6"
        >
          <div className="flex flex-col gap-1">
            <h2 id="credential-details" className="text-sm font-semibold">
              Credential details
            </h2>
            <p className="text-xs text-muted-foreground">
              Created{" "}
              {formatDistanceToNow(new Date(credential.createdAt), {
                addSuffix: true,
              })}{" "}
              · Updated{" "}
              {formatDistanceToNow(new Date(credential.updatedAt), {
                addSuffix: true,
              })}
            </p>
          </div>
          <CredentialForm
            key={credential.id}
            defaultValues={{
              name: credential.name,
              type: credential.type,
              provider: credential.provider,
              value: credential.value,
            }}
            pending={update.isPending || remove.isPending}
            error={update.error?.message}
            submitLabel="Save changes"
            onSubmit={(values) =>
              update.mutate(
                {
                  credentialId,
                  ...values,
                  value:
                    values.value === credential.value
                      ? undefined
                      : values.value,
                },
                { onError: handlerError },
              )
            }
          />
        </section>
        <section
          aria-labelledby="credential-usage"
          className="flex min-w-0 flex-col gap-5"
        >
          <div className="flex flex-col gap-1">
            <h2 id="credential-usage" className="text-sm font-semibold">
              Used by
            </h2>
            <p className="text-xs text-muted-foreground">
              Nodes using this credential in your workflows.
            </p>
          </div>
          {credential.nodes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              This credential is not used by any nodes yet.
            </p>
          ) : (
            <ul className="flex min-w-0 flex-col gap-2">
              {credential.nodes.map((node) => {
                const metadata = nodeMetadata[node.type];
                return (
                  <li key={node.id}>
                    <Link
                      href={`/workflows/${node.workflow.id}`}
                      className="group flex min-w-0 items-start gap-4 p-3 outline-none hover:bg-muted focus-visible:ring-1 focus-visible:ring-ring"
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center bg-secondary text-foreground">
                        <WorkflowIcon className="size-6" />
                      </span>
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="truncate text-sm font-semibold group-hover:underline">
                          {node.name === node.type ? metadata.label : node.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {metadata.description}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {node.workflow.name}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
      <AlertDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          if (!remove.isPending) {
            setDeleteOpen(open);
            if (!open) remove.reset();
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete credential?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete {credential.name} and disconnect it from any
              associated nodes. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {remove.isError && (
            <p role="alert" className="text-sm text-destructive">
              {remove.error.message}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={remove.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={remove.isPending}
              onClick={() =>
                remove.mutate(
                  { credentialId },
                  {
                    onSuccess: () => router.push("/credentials"),
                    onError: handlerError,
                  },
                )
              }
            >
              {remove.isPending ? "Deleting..." : "Delete credential"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function CredentialLoadingView() {
  return <EntityLoadingView entity="credential" />;
}
export function CredentialErrorView() {
  return (
    <EntityErrorView
      entity="credential"
      message="An error occurred while fetching this credential."
    />
  );
}
