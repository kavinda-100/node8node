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

const formSchema = z.object({
  variableName: z
    .string()
    .min(1, { message: "Variable name is required" })
    .regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/, {
      message:
        "Variable name must start with a letter or underscore and container only letters, numbers, and underscores",
    }),
  botUserName: z.string().min(1, { message: "Bot user name is required" }),
  content: z
    .string()
    .min(1, { message: "Content is required" })
    .max(2000, { message: "Content must be at most 2000 characters" })
    .optional(),
  webhookUrl: z.url({ message: "Invalid URL" }),
});

export type DiscordDialogFormValues = z.infer<typeof formSchema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: z.infer<typeof formSchema>) => void;
  defaultValues?: Partial<DiscordDialogFormValues>;
}

export const DiscordDialog = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues = {},
}: Props) => {
  const id = useId();
  const { variableName, content, botUserName, webhookUrl } = defaultValues;
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variableName: variableName || "",
      content: content || "",
      botUserName: botUserName || "",
      webhookUrl: webhookUrl || "",
    },
  });

  // Reset form values when dialog opens with new defaults
  useEffect(() => {
    if (open) {
      form.reset({
        variableName: variableName || "",
        content: content || "",
        botUserName: botUserName || "",
        webhookUrl: webhookUrl || "",
      });
    }
  }, [open, variableName, content, botUserName, webhookUrl, form]);

  const watchVariableName =
    useWatch({ control: form.control, name: "variableName" }) || "discoed";

  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    onSubmit(values);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] w-auto min-w-50 overflow-y-auto md:min-w-150">
        <DialogHeader>
          <DialogTitle>Discord</DialogTitle>
          <DialogDescription>
            Configure settings for the Discord node.
          </DialogDescription>
        </DialogHeader>
        <details className="text-muted-foreground text-sm">
          <summary className="cursor-pointer font-medium text-foreground">
            How to set up Discord
          </summary>
          <ol className="mt-2 list-decimal space-y-2 pl-4">
            <li>Open your Discord channel settings and select Integrations.</li>
            <li>Choose Webhooks, then create a new webhook.</li>
            <li>Copy the webhook URL and paste it into the field below.</li>
          </ol>
        </details>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="mt-4">
          <FieldGroup>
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
                    placeholder="discord"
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
              name="webhookUrl"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${id}-webhook-url`}>
                    Webhook URL
                  </FieldLabel>
                  <Input
                    {...field}
                    id={`${id}-webhook-url`}
                    aria-invalid={fieldState.invalid}
                    placeholder="https://discord.com/api/webhooks/..."
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="content"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${id}-content`}>
                    Message Content
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id={`${id}-content`}
                    aria-invalid={fieldState.invalid}
                    placeholder="Hello, {{json user.name}}! Your order {{json order.id}} has been shipped."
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
              name="botUserName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${id}-bot-user-name`}>
                    Bot User Name
                  </FieldLabel>
                  <Input
                    {...field}
                    id={`${id}-bot-user-name`}
                    aria-invalid={fieldState.invalid}
                    placeholder="MyBot"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
