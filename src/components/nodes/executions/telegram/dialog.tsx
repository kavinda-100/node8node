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
import Link from "next/link";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useEffect, useId, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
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
  chatId: z.string().min(1, { message: "Chat ID is required" }),
  content: z.string().min(1, { message: "Message content is required" }),
});

export type TelegramFormValues = z.infer<typeof formSchema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: z.infer<typeof formSchema>) => void;
  defaultValues?: Partial<TelegramFormValues>;
}

export const TelegramDialog = ({
  open,
  onOpenChange,
  onSubmit,
  defaultValues = {},
}: Props) => {
  const id = useId();
  const { variableName, chatId, content, credentialId } = defaultValues;
  const credentials = useProviderCredentials("TELEGRAM", open);
  const trpc = useTRPC();
  const lookup = useMutation(
    trpc.credentials.findTelegramChats.mutationOptions(),
  );
  const requestId = useRef(0);
  const [lookupState, setLookupState] = useState<
    | { status: "idle" | "loading" | "empty" }
    | { status: "found"; chats: { id: string; name: string }[] }
  >({ status: "idle" });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      credentialId: defaultValues.credentialId || "",
      variableName: defaultValues.variableName || "",
      chatId: defaultValues.chatId || "",
      content: defaultValues.content || "",
    },
  });

  // Reset form values when dialog opens with new defaults
  useEffect(() => {
    if (open) {
      form.reset({
        credentialId: credentialId || "",
        variableName: variableName || "",
        chatId: chatId || "",
        content: content || "",
      });
    }
  }, [open, variableName, chatId, content, credentialId, form]);

  useEffect(() => {
    const activeRequest = requestId;
    return () => {
      activeRequest.current++;
    };
  }, [open]);

  const watchVariableName =
    useWatch({ control: form.control, name: "variableName" }) || "telegram";

  const findChats = async (selectedCredential: string) => {
    const currentRequest = ++requestId.current;
    setLookupState({ status: "loading" });
    try {
      const chats = await lookup.mutateAsync({
        credentialId: selectedCredential,
      });
      if (requestId.current !== currentRequest) return;
      if (!chats.length) {
        setLookupState({ status: "empty" });
      } else {
        setLookupState({ status: "found", chats });
        if (chats.length === 1 && !form.getValues("chatId").trim()) {
          form.setValue("chatId", chats[0].id, {
            shouldDirty: true,
            shouldValidate: true,
          });
        }
      }
    } catch {
      if (requestId.current === currentRequest)
        setLookupState({ status: "empty" });
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      requestId.current++;
      setLookupState({ status: "idle" });
    }
    onOpenChange(nextOpen);
  };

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
    setLookupState({ status: "idle" });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90dvh] w-auto min-w-50 overflow-y-auto md:min-w-150">
        <DialogHeader>
          <DialogTitle>Telegram</DialogTitle>
          <DialogDescription>
            Configure settings for the Telegram node.
          </DialogDescription>
        </DialogHeader>
        <details className="text-muted-foreground text-sm">
          <summary className="cursor-pointer font-medium text-foreground">
            How to set up Telegram
          </summary>
          <ol className="mt-2 list-decimal space-y-2 pl-4">
            <li>
              Open{" "}
              <a
                className="underline"
                href="https://t.me/BotFather"
                target="_blank"
                rel="noreferrer"
              >
                @BotFather
              </a>{" "}
              in Telegram, send <code>/newbot</code>, and follow the prompts to
              get your bot token.
            </li>
            <li>
              In{" "}
              <Link className="underline" href="/credentials">
                Credentials
              </Link>
              , create an API key with Telegram as the provider and paste the
              bot token as its value. Then select it below. Keep the token
              private.
            </li>
            <li>
              Open your bot and press Start, then send it a message. For a
              group, add the bot and send it a message it can receive.
            </li>
            <li>
              Select your credential below to look for recent chats. If no chat
              is found, send your bot a message and try again, or enter the chat
              ID manually. For a channel, the bot needs permission to post; a
              public channel username (such as <code>@channelname</code>) also
              works.
            </li>
          </ol>
        </details>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="mt-4">
          <FieldGroup>
            <Controller
              control={form.control}
              name="credentialId"
              render={({ field, fieldState }) => (
                <CredentialSelect
                  id={`${id}-credential`}
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    void findChats(value);
                  }}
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
                    placeholder="telegram"
                  />
                  <FieldDescription>
                    Use this name to reference the result in other nodes:{" "}
                    {`{{${watchVariableName}.telegramMessageSent}}`}
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="chatId"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${id}-chat-id`}>Chat ID</FieldLabel>
                  <Input
                    {...field}
                    id={`${id}-chat-id`}
                    aria-invalid={fieldState.invalid}
                    placeholder="Chat ID or {{chatId}}"
                  />
                  <div
                    aria-live="polite"
                    className="text-muted-foreground text-xs"
                  >
                    {lookupState.status === "loading" &&
                      "Looking for Telegram chats..."}
                    {lookupState.status === "empty" &&
                      "Couldn’t find a chat automatically. Send your bot a message and try again, or enter the chat ID manually."}
                    {lookupState.status === "found" && (
                      <div className="space-y-1">
                        <p>Select a recent chat:</p>
                        {lookupState.chats.map((chat) => (
                          <button
                            key={chat.id}
                            type="button"
                            className="mr-3 underline"
                            onClick={() =>
                              form.setValue("chatId", chat.id, {
                                shouldDirty: true,
                                shouldValidate: true,
                              })
                            }
                          >
                            {chat.name} ({chat.id})
                          </button>
                        ))}
                      </div>
                    )}
                    {(lookupState.status === "empty" ||
                      lookupState.status === "found") && (
                      <button
                        type="button"
                        className="ml-2 underline"
                        onClick={() =>
                          void findChats(form.getValues("credentialId"))
                        }
                      >
                        Try again
                      </button>
                    )}
                  </div>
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
                    placeholder="Hello, {{user.name}}!"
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
