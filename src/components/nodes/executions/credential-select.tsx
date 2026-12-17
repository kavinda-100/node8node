"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import type { CredentialProvider } from "@/generated/prisma/enums";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function useProviderCredentials(
  provider: CredentialProvider,
  open: boolean,
) {
  const trpc = useTRPC();
  return useQuery({
    ...trpc.credentials.listForProvider.queryOptions({ provider }),
    enabled: open,
    staleTime: 0,
    refetchOnMount: "always",
  });
}

export function CredentialSelect({
  id,
  value,
  onChange,
  onBlur,
  error,
  query,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  query: ReturnType<typeof useProviderCredentials>;
}) {
  const selected = query.data?.find((item) => item.id === value);
  const missing = Boolean(value && query.isSuccess && !selected);
  return (
    <Field data-invalid={Boolean(error || missing)}>
      <FieldLabel htmlFor={id}>Credential</FieldLabel>
      <Select
        value={selected?.id ?? null}
        onValueChange={(next) => {
          if (next) onChange(next);
        }}
        disabled={query.isPending || query.isError}
      >
        <SelectTrigger
          id={id}
          onBlur={onBlur}
          aria-invalid={Boolean(error || missing)}
          className="w-full"
        >
          <SelectValue
            placeholder={
              query.isPending ? "Loading credentials..." : "Select a credential"
            }
          >
            {selected?.name}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {query.data?.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {query.isError && (
        <FieldError>
          Could not load credentials. Reopen the dialog to retry.
        </FieldError>
      )}
      {missing && (
        <FieldError>
          The selected credential is no longer available. Select another
          credential.
        </FieldError>
      )}
      {error && <FieldError>{error}</FieldError>}
      {query.isSuccess && query.data.length === 0 && (
        <FieldDescription>
          No matching API keys.{" "}
          <Link className="underline" href="/credentials">
            Manage credentials
          </Link>
          .
        </FieldDescription>
      )}
    </Field>
  );
}
