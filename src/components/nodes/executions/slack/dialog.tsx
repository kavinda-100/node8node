"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import z from "zod";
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
  variableName: z
    .string()
    .min(1, { message: "Variable name is required" })
    .regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/, {
      message: "Variable name must be a valid identifier",
    }),
  webhookUrl: z.url({ message: "Invalid URL" }),
  content: z.string().min(1, { message: "Content is required" }),
});

export type SlackDialogFormValues = z.infer<typeof formSchema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: SlackDialogFormValues) => void;
  defaultValues?: Partial<SlackDialogFormValues>;
}

export const SlackDialog = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues = {},
}: Props) => {
  const id = useId();
  const { variableName, webhookUrl, content } = defaultValues;
  const form = useForm<SlackDialogFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      variableName: variableName || "",
      webhookUrl: webhookUrl || "",
      content: content || "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        variableName: variableName || "",
        webhookUrl: webhookUrl || "",
        content: content || "",
      });
    }
  }, [open, variableName, webhookUrl, content, form]);

  const watchedName =
    useWatch({ control: form.control, name: "variableName" }) || "slack";

  const handleSubmit = (values: SlackDialogFormValues) => {
    onSubmit(values);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] w-auto min-w-50 overflow-y-auto md:min-w-150">
        <DialogHeader>
          <DialogTitle>Slack</DialogTitle>
          <DialogDescription>
            Configure settings for the Slack node.
          </DialogDescription>
        </DialogHeader>
        <details className="text-muted-foreground text-sm">
          <summary className="cursor-pointer font-medium text-foreground">
            How to set up Slack
          </summary>
          <ol className="mt-2 list-decimal space-y-2 pl-4">
            <li>Enable Incoming Webhooks in your Slack app.</li>
            <li>
              Add a webhook to your workspace and copy its URL into the field
              below.
            </li>
            <li>
              Make sure the <strong>key</strong> is <strong>content</strong>{" "}
              when you set up the webhook payload in Slack.
            </li>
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
                    placeholder="slack"
                  />
                  <FieldDescription>
                    Use this name to reference the result in other nodes:{" "}
                    {`{{${watchedName}.slackMessageSent}}`}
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
                    placeholder="https://hooks.slack.com/services/..."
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
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
