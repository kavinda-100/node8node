"use client";

import { Suspense, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { formatDistanceToNow } from "date-fns";
import { KeyRoundIcon } from "lucide-react";
import {
  EntityContainer,
  EntityEmptyView,
  EntityErrorView,
  EntityHeader,
  EntityItemView,
  EntityListView,
  EntityLoadingView,
  EntityPagination,
  EntitySearch,
} from "@/components/entity-components";
import { CreateCredentialDialog } from "@/components/credentials/create-credential-dialog";
import { useCredentialsParam } from "@/hooks/credentials/use-credentials-param";
import { useSuspenseGetManyCredentials } from "@/hooks/credentials/use-credentials";
import { useEntitySearch } from "@/hooks/use-entity-search";

export default function Credentials() {
  const [open, setOpen] = useState(false);
  const [params, setParams] = useCredentialsParam();
  const { searchValue, onSearchChange } = useEntitySearch({
    params,
    setParams,
  });
  return (
    <>
      <CreateCredentialDialog open={open} onOpenChange={setOpen} />
      <EntityContainer
        header={
          <EntityHeader
            title="Credentials"
            description="Manage your credentials here."
            newButtonLabel="New Credential"
            onNew={() => setOpen(true)}
          />
        }
        search={
          <EntitySearch
            value={searchValue}
            onChange={onSearchChange}
            placeholder="Search credentials..."
          />
        }
        pagination={
          <ErrorBoundary
            fallback={null}
            resetKeys={[params.search, params.page, params.limit]}
          >
            <Suspense fallback={null}>
              <CredentialsPagination />
            </Suspense>
          </ErrorBoundary>
        }
      >
        <ErrorBoundary
          fallback={<CredentialsErrorView />}
          resetKeys={[params.search, params.page, params.limit]}
        >
          <Suspense fallback={<CredentialsLoadingView />}>
            <CredentialsList onNew={() => setOpen(true)} />
          </Suspense>
        </ErrorBoundary>
      </EntityContainer>
    </>
  );
}

function CredentialsList({ onNew }: { onNew: () => void }) {
  const [params] = useCredentialsParam();
  const { query } = useSuspenseGetManyCredentials();

  return (
    <EntityListView
      items={query.data.credentials}
      getKey={(credential) => credential.id}
      emptyView={
        <EntityEmptyView
          emptyTitle="No credentials found"
          emptyDescription={
            params.search
              ? "Try a different search or create a credential."
              : "Create a credential to use in your workflows."
          }
          onNew={onNew}
        />
      }
      renderItem={(credential) => (
        <EntityItemView
          href={`/credentials/${credential.id}`}
          title={credential.name}
          description={credential.type === "API_KEY" ? "API key" : "OAuth 2.0"}
          footerText={`Created ${formatDistanceToNow(new Date(credential.createdAt), { addSuffix: true })} - Updated ${formatDistanceToNow(new Date(credential.updatedAt), { addSuffix: true })}`}
          image={<KeyRoundIcon className="size-6" />}
        />
      )}
    />
  );
}

function CredentialsPagination() {
  const [params, setParams] = useCredentialsParam();
  const { query } = useSuspenseGetManyCredentials();

  return (
    <EntityPagination
      page={query.data.currentPage}
      totalPages={query.data.totalPages}
      disabled={query.isFetching}
      onPageChange={(page) => void setParams({ ...params, page })}
    />
  );
}

export function CredentialsLoadingView() {
  return <EntityLoadingView entity="credentials" />;
}
export function CredentialsErrorView() {
  return (
    <EntityErrorView
      entity="credentials"
      message="An error occurred while fetching credentials."
    />
  );
}
