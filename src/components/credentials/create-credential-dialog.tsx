"use client";

import { CredentialForm } from "@/components/credentials/credential-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCreateCredential } from "@/hooks/credentials/use-credentials";
import { useUpgradeModel } from "@/hooks/use-upgradeModel";

export function CreateCredentialDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const create = useCreateCredential();
  const { handlerError, modal } = useUpgradeModel();

  function handleOpenChange(nextOpen: boolean) {
    if (create.isPending) return;
    if (!nextOpen) create.reset();
    onOpenChange(nextOpen);
  }

  return (
    <>
      {modal}
      <Dialog open={open} onOpenChange={handleOpenChange}>
        {open && (
          <DialogContent showCloseButton={!create.isPending}>
            <DialogHeader>
              <DialogTitle>New credential</DialogTitle>
              <DialogDescription>
                Add a credential to use in your workflows.
              </DialogDescription>
            </DialogHeader>
            <CredentialForm
              pending={create.isPending}
              error={create.error?.message}
              submitLabel="Create credential"
              onCancel={() => handleOpenChange(false)}
              onSubmit={(values) =>
                create.mutate(values, {
                  onSuccess: () => {
                    create.reset();
                    onOpenChange(false);
                  },
                  onError: handlerError,
                })
              }
            />
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
