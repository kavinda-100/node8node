/**
 * Reusable components for entity management, including headers, containers, search, pagination, and state views (loading, error, empty).
 * */

import React from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import {
  AlertTriangleIcon,
  Loader2Icon,
  MoreVerticalIcon,
  PackageOpenIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Empty,
  EmptyTitle,
  EmptyDescription,
  EmptyHeader,
  EmptyContent,
  EmptyMedia,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
          className={"cursor-pointer"}
        >
          Previous
        </Button>
        <Button
          variant={"outline"}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages || disabled}
          className={"cursor-pointer"}
        >
          Next
        </Button>
      </div>
    </div>
  );
};

// ----------- StateView Components -----------
interface EntityStateViewProps {
  message?: string;
}

// ----------- EntityLoadingView Component -----------
interface EntityLoadingViewProps extends EntityStateViewProps {
  entity?: string;
}
export const EntityLoadingView: React.FC<EntityLoadingViewProps> = ({
  entity = "items",
  message,
}) => {
  return (
    <div
      className={
        "flex justify-center items-center h-full flex-1 flex-col gap-y-4"
      }
    >
      <Loader2Icon className={"size-6 animate-spin text-primary"} />
      <p className={"text-sm text-muted-foreground"}>
        {`Loading ${entity}...`}
      </p>
      {!!message && (
        <p className={"text-sm text-muted-foreground"}>{message}</p>
      )}
    </div>
  );
};

// ----------- EntityErrorView Component -----------
interface EntityErrorViewProps extends EntityStateViewProps {
  entity?: string;
}
export const EntityErrorView: React.FC<EntityErrorViewProps> = ({
  entity = "items",
  message,
}) => {
  return (
    <div
      className={
        "flex justify-center items-center h-full flex-1 flex-col gap-y-4"
      }
    >
      <AlertTriangleIcon className={"size-10 text-red-500"} />
      <p className={"text-sm text-muted-foreground"}>{`Error in ${entity}`}</p>
      {!!message && (
        <p className={"text-sm text-muted-foreground"}>{message}</p>
      )}
    </div>
  );
};

// ----------- EntityEmptyView Component -----------
interface EntityEmptyViewProps {
  onNew?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  loading?: boolean;
}
export const EntityEmptyView: React.FC<EntityEmptyViewProps> = ({
  emptyTitle,
  emptyDescription,
  onNew,
  loading,
}) => {
  return (
    <Empty
      className={
        "border border-dashed bg-white dark:bg-black dark:border-neutral-800"
      }
    >
      <EmptyHeader>
        <EmptyMedia variant={"icon"}>
          <PackageOpenIcon className={"size-10 text-muted-foreground"} />
        </EmptyMedia>
        <EmptyTitle>{emptyTitle || "No items found"}</EmptyTitle>
        {!!emptyDescription && (
          <EmptyDescription className={"text-muted-foreground"}>
            {emptyDescription}
          </EmptyDescription>
        )}
      </EmptyHeader>
      <EmptyContent>
        {onNew && (
          <Button onClick={onNew} variant={"outline"} disabled={loading}>
            <PlusIcon data-icon="inline-start" className={"size-4"} />
            {loading ? "Creating..." : "Create New"}
          </Button>
        )}
      </EmptyContent>
    </Empty>
  );
};

// ----------- EntityListView Component -----------
interface EntityListViewProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  getKey?: (item: T, index: number) => string | number;
  emptyView?: React.ReactNode;
  className?: string;
}
export const EntityListView = <T,>({
  items,
  renderItem,
  getKey,
  emptyView,
  className,
}: EntityListViewProps<T>) => {
  if (items.length === 0 && emptyView) {
    return (
      <div className={"flex-1 flex items-center justify-center"}>
        <div className={"max-w-xl mx-auto w-full"}>{emptyView}</div>
      </div>
    );
  }

  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      {items.map((item, index) => (
        <React.Fragment key={getKey ? getKey(item, index) : index}>
          {renderItem(item, index)}
        </React.Fragment>
      ))}
    </div>
  );
};

// ----------- EntityItemView Component -----------
interface EntityItemViewProps {
  href: string;
  title: string;
  description?: string;
  footerText?: string;
  image?: React.ReactNode;
  actions?: React.ReactNode;
  onEdit?: () => void;
  onRemove?: () => void | Promise<void>;
  isRemoving?: boolean;
  className?: string;
}
export const EntityItemView: React.FC<EntityItemViewProps> = ({
  href,
  title,
  description,
  footerText,
  image,
  actions,
  onEdit,
  onRemove,
  isRemoving,
  className,
}) => {
  return (
    <Card
      className={cn(
        "relative min-w-0 gap-0 border border-dashed border-transparent p-0 ring-0 hover:border-border focus-within:ring-1 focus-within:ring-ring",
        isRemoving && "opacity-50 cursor-not-allowed",
        className,
      )}
    >
      <Link
        href={href}
        prefetch
        className="group flex min-w-0 gap-4 p-4 pr-16 outline-none sm:p-5 sm:pr-16"
      >
        {image && (
          <div className="flex size-11 shrink-0 items-center justify-center bg-secondary text-foreground">
            {image}
          </div>
        )}
        <CardHeader className="min-w-0 flex-1 grid-cols-[minmax(0,1fr)] gap-1 p-0">
          <CardTitle className="truncate text-base font-semibold leading-snug group-hover:underline underline-offset-4">
            {title}
          </CardTitle>
          {description && (
            <CardDescription className="truncate text-sm leading-relaxed">
              {description}
            </CardDescription>
          )}
          {footerText && (
            <p className="mt-2 text-xs break-words text-muted-foreground">
              {footerText}
            </p>
          )}
        </CardHeader>
      </Link>
      {(actions || onEdit || onRemove) && (
        <div className="absolute top-3 right-3 flex items-center gap-2">
          {actions}
          {(onEdit || onRemove) && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Actions for ${title}`}
                    disabled={isRemoving}
                  />
                }
              >
                <MoreVerticalIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  {onEdit && (
                    <DropdownMenuItem
                      onClick={onEdit}
                      className="cursor-pointer"
                    >
                      <PencilIcon />
                      Edit
                    </DropdownMenuItem>
                  )}
                  {onRemove && (
                    <DropdownMenuItem
                      variant="destructive"
                      disabled={isRemoving}
                      onClick={() => void onRemove()}
                      className={"cursor-pointer"}
                    >
                      <Trash2Icon />
                      {isRemoving ? "Removing..." : "Remove"}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      )}
    </Card>
  );
};
