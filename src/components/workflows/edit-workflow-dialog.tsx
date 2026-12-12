"use client";

import { useId, useState, type FormEvent } from "react";
import type { Workflow } from "@/generated/prisma/client";
import { useUpdateWorkflow } from "@/hooks/workflows/use-workflows";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function EditWorkflowDialog({
  workflow,
  open,
  onOpenChange,
}: {
  workflow: Workflow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const updateWorkflow = useUpdateWorkflow();
  function handleOpenChange(nextOpen: boolean) {
    if (updateWorkflow.isPending) return;
    if (!nextOpen) updateWorkflow.reset();
    onOpenChange(nextOpen);
  }
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {open && (
        <EditWorkflowForm
          workflow={workflow}
          updateWorkflow={updateWorkflow}
          onClose={() => {
            updateWorkflow.reset();
            onOpenChange(false);
          }}
        />
      )}
    </Dialog>
  );
}

function EditWorkflowForm({
  workflow,
  onClose,
  updateWorkflow,
}: {
  workflow: Workflow;
  onClose: () => void;
  updateWorkflow: ReturnType<typeof useUpdateWorkflow>;
}) {
  const [name, setName] = useState(workflow.name);
  const [description, setDescription] = useState(workflow.description ?? "");
  const [nameError, setNameError] = useState("");
  const nameId = useId();
  const descriptionId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError("Enter a workflow title.");
      return;
    }
    if (
      trimmedName.length > 100 ||
      description.length > 500 ||
      updateWorkflow.isPending
    )
      return;

    setNameError("");
    updateWorkflow.mutate(
      { workflowId: workflow.id, name: trimmedName, description },
      { onSuccess: onClose },
    );
  }

  return (
    <DialogContent showCloseButton={!updateWorkflow.isPending}>
      <DialogHeader>
        <DialogTitle>Edit workflow</DialogTitle>
        <DialogDescription>
          Update the title and description of your workflow.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <FieldGroup>
          <Field data-invalid={!!nameError}>
            <FieldLabel htmlFor={nameId}>Title</FieldLabel>
            <Input
              id={nameId}
              value={name}
              maxLength={100}
              required
              disabled={updateWorkflow.isPending}
              aria-invalid={!!nameError}
              aria-describedby={nameError ? `${nameId}-error` : undefined}
              onChange={(event) => {
                setName(event.target.value);
                setNameError("");
              }}
            />
            <FieldError id={`${nameId}-error`}>{nameError}</FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor={descriptionId}>Description</FieldLabel>
            <Textarea
              id={descriptionId}
              value={description}
              maxLength={500}
              disabled={updateWorkflow.isPending}
              onChange={(event) => setDescription(event.target.value)}
            />
          </Field>
        </FieldGroup>
        {updateWorkflow.isError && (
          <FieldError>{updateWorkflow.error.message}</FieldError>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={updateWorkflow.isPending}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={updateWorkflow.isPending}>
            {updateWorkflow.isPending ? "Saving..." : "Save changes"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
