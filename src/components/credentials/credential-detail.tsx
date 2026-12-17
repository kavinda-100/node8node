"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { ArrowLeftIcon, Trash2Icon } from "lucide-react";
import { CredentialForm } from "@/components/credentials/credential-form";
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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Credential details</CardTitle>
          <CardDescription>
            Created{" "}
            {formatDistanceToNow(new Date(credential.createdAt), {
              addSuffix: true,
            })}{" "}
            · Updated{" "}
            {formatDistanceToNow(new Date(credential.updatedAt), {
              addSuffix: true,
            })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CredentialForm
            key={credential.id}
            defaultValues={{
              name: credential.name,
              type: credential.type,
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
        </CardContent>
      </Card>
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
