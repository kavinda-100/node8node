"use client";

import { useId, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { CredentialProvider, CredentialType } from "@/generated/prisma/enums";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const schema = z.object({
  name: z.string().trim().min(1, "Enter a credential name."),
  type: z.enum(CredentialType),
  provider: z.enum(CredentialProvider).nullable(),
  value: z.string().min(1, "Enter a credential value."),
});

export type CredentialFormValues = z.infer<typeof schema>;

export function CredentialForm({
  defaultValues,
  onSubmit,
  pending,
  error,
  submitLabel,
  onCancel,
}: {
  defaultValues?: CredentialFormValues;
  onSubmit: (values: CredentialFormValues) => void;
  pending: boolean;
  error?: string;
  submitLabel: string;
  onCancel?: () => void;
}) {
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const form = useForm<CredentialFormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues ?? {
      name: "",
      type: CredentialType.API_KEY,
      provider: null,
      value: "",
    },
  });

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      <FieldGroup>
        <Controller
          control={form.control}
          name="name"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
              <Input
                {...field}
                id={`${id}-name`}
                aria-invalid={fieldState.invalid}
                disabled={pending}
                placeholder="My credential"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="type"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${id}-type`}>Type</FieldLabel>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  if (value) field.onChange(value);
                }}
                disabled={pending}
              >
                <SelectTrigger
                  id={`${id}-type`}
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid}
                  className="w-full"
                >
                  <SelectValue>
                    {field.value === CredentialType.API_KEY
                      ? "API key"
                      : "OAuth 2.0"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value={CredentialType.API_KEY}>
                      API key
                    </SelectItem>
                    <SelectItem value={CredentialType.OAUTH2}>
                      OAuth 2.0
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="provider"
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor={`${id}-provider`}>Provider</FieldLabel>
              <Select
                value={field.value ?? "none"}
                onValueChange={(value) =>
                  field.onChange(value === "none" ? null : value)
                }
                disabled={pending}
              >
                <SelectTrigger
                  id={`${id}-provider`}
                  onBlur={field.onBlur}
                  className="w-full"
                >
                  <SelectValue>
                    {field.value === "GEMINI"
                      ? "Gemini"
                      : field.value === "OPENAI"
                        ? "OpenAI"
                        : field.value === "ANTHROPIC"
                          ? "Anthropic"
                          : field.value === "TELEGRAM"
                            ? "Telegram"
                            : "None"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="GEMINI">Gemini</SelectItem>
                    <SelectItem value="OPENAI">OpenAI</SelectItem>
                    <SelectItem value="ANTHROPIC">Anthropic</SelectItem>
                    <SelectItem value="TELEGRAM">Telegram</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="value"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${id}-value`}>Value</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  {...field}
                  id={`${id}-value`}
                  type={revealed ? "text" : "password"}
                  autoComplete="off"
                  aria-invalid={fieldState.invalid}
                  disabled={pending}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    size="icon-xs"
                    aria-label={
                      revealed
                        ? "Hide credential value"
                        : "Show credential value"
                    }
                    aria-pressed={revealed}
                    disabled={pending}
                    onClick={() => setRevealed(!revealed)}
                  >
                    {revealed ? <EyeOffIcon /> : <EyeIcon />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>
      {error && <FieldError>{error}</FieldError>}
      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={onCancel}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
