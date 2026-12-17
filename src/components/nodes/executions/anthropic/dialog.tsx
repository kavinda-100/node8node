"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useEffect, useId } from "react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { CredentialSelect, useProviderCredentials } from "../credential-select";

const formSchema = z.object({
  credentialId: z.string().min(1, "Select a credential"),
  variableName: z
    .string()
    .min(1, { message: "Variable name is required" })
    .regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/, {
      message:
        "Variable name must start with a letter or underscore and contain only letters, numbers, and underscores",
    }),
  systemPrompt: z.string().optional(),
  userPrompt: z.string().min(1, { message: "User prompt is required" }),
});

export type AnthropicAIFormValues = z.infer<typeof formSchema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: z.infer<typeof formSchema>) => void;
  defaultValues?: Partial<AnthropicAIFormValues>;
}

export const AnthropicDialog = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues = {},
}: Props) => {
  const id = useId();
  const { variableName, systemPrompt, userPrompt, credentialId } =
    defaultValues;
  const credentials = useProviderCredentials("ANTHROPIC", open);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      credentialId: defaultValues.credentialId || "",
      variableName: defaultValues.variableName || "",
      systemPrompt: defaultValues.systemPrompt || "",
      userPrompt: defaultValues.userPrompt || "",
    },
  });

  // Reset form values when dialog opens with new defaults
  useEffect(() => {
    if (open) {
      form.reset({
        credentialId: credentialId || "",
        variableName: variableName || "",
        systemPrompt: systemPrompt || "",
        userPrompt: userPrompt || "",
      });
    }
  }, [open, variableName, systemPrompt, userPrompt, credentialId, form]);

  const watchVariableName =
    useWatch({ control: form.control, name: "variableName" }) || "anthropic";

  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    if (
      !credentials.isSuccess ||
      !credentials.data.some(
        (credential) => credential.id === values.credentialId,
      )
    ) {
      form.setError("credentialId", {
        message: "Select an available credential",
      });
      return;
    }
    onSubmit(values);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={"w-auto min-w-50 md:min-w-150"}>
        <DialogHeader>
          <DialogTitle>Anthropic AI</DialogTitle>
          <DialogDescription>
            Configure settings for the Anthropic AI node.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="mt-4">
          <FieldGroup>
            <Controller
              control={form.control}
              name="credentialId"
              render={({ field, fieldState }) => (
                <CredentialSelect
                  id={`${id}-credential`}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                  query={credentials}
                />
              )}
            />
            <Controller
              control={form.control}
              name="variableName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${id}-variable-name`}>
                    Variable Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id={`${id}-variable-name`}
                    aria-invalid={fieldState.invalid}
                    placeholder="anthropic"
                  />
                  <FieldDescription>
                    Use this name to reference the result in other nodes:{" "}
                    {`{{${watchVariableName}.aiResponse}}`}
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="systemPrompt"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${id}-system-prompt`}>
                    System Prompt
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id={`${id}-system-prompt`}
                    aria-invalid={fieldState.invalid}
                    placeholder="You are a helpful assistant."
                    rows={4}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="userPrompt"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${id}-user-prompt`}>
                    User Prompt
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id={`${id}-user-prompt`}
                    aria-invalid={fieldState.invalid}
                    placeholder="Summarize the following text: {{json posts.httpResponse.data}}"
                    rows={3}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button
              type="submit"
              disabled={credentials.isPending || credentials.isError}
            >
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
