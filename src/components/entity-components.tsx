import React from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { PlusIcon, SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";

// ----------- EntityHeader Component -----------
type EntityHeaderProps = {
  title: string;
  description?: string;
  newButtonLabel?: string;
  disabled?: boolean;
  isCreating?: boolean;
} & (
  | { onNew: () => void; newButtonHref?: never }
  | { newButtonHref: string; onNew?: never }
  | { onNew?: never; newButtonHref?: never }
);

export const EntityHeader: React.FC<EntityHeaderProps> = ({
  title,
  description,
  newButtonLabel,
  onNew,
  newButtonHref,
  disabled,
  isCreating,
}) => {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      {onNew && !newButtonHref && (
        <Button onClick={onNew} disabled={disabled} size={"lg"}>
          <PlusIcon data-icon="inline-start" className={"size-4"} />
          {isCreating ? "Creating..." : newButtonLabel || "New"}
        </Button>
      )}
      {newButtonHref && !onNew && (
        <Link href={newButtonHref} prefetch className={buttonVariants()}>
          <PlusIcon data-icon="inline-start" className={"size-4"} />
          {newButtonLabel || "New"}
        </Link>
      )}
    </div>
  );
};

// ----------- EntityContainer Component -----------
type EntityContainerProps = {
  children: React.ReactNode;
  header?: React.ReactNode;
  search?: React.ReactNode;
  pagination?: React.ReactNode;
};
export const EntityContainer: React.FC<EntityContainerProps> = ({
  children,
  header,
  search,
  pagination,
}) => {
  return (
    <div className="flex h-full flex-col gap-y-6 p-4 md:p-6 lg:p-8">
      {header}
      <div className="flex flex-col gap-y-4 h-full">
        {search}
        {children}
      </div>
      {pagination}
    </div>
  );
};

// ----------- EntitySearch Component -----------
type EntitySearchProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};
export const EntitySearch: React.FC<EntitySearchProps> = ({
  value,
  onChange,
  placeholder,
}) => {
  return (
    <div className={"relative ml-auto"}>
      <SearchIcon
        className={
          "size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        }
      />
      <Input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || "Search..."}
        className={"mex-w-[200px] bg-background shadow-none border-border pl-8"}
      />
    </div>
  );
};

// ----------- EntityPagination Component -----------
type EntityPaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
};

export const EntityPagination: React.FC<EntityPaginationProps> = ({
  page,
  totalPages,
  onPageChange,
  disabled,
}) => {
  return (
    <div className={"flex items-center justify-between gap-x-2 w-full"}>
      <div className={"flex-1 text-sm text-muted-foreground"}>
        Page {page} of {totalPages || 1}
      </div>

      <div className={"flex items-center justify-end py-4"}>
        <Button
          variant={"outline"}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1 || disabled}
        >
          Previous
        </Button>
        <Button
          variant={"outline"}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages || disabled}
        >
          Next
        </Button>
      </div>
    </div>
  );
};
