import { Suspense } from "react";
import type { SearchParams } from "nuqs/server";
import { ErrorBoundary } from "react-error-boundary";
import { credentialParamsLoader } from "@/lib/nuqs";
import { HydrateClient } from "@/trpc/server";
import { prefetchCredentials } from "./prefetch";
import Credentials, {
  CredentialsErrorView,
  CredentialsLoadingView,
} from "@/components/credentials/credentials";

export default function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <Suspense fallback={<CredentialsLoadingView />}>
      <CredentialsPage searchParams={searchParams} />
    </Suspense>
  );
}

async function CredentialsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = credentialParamsLoader(await searchParams);
  prefetchCredentials(params);
  return (
    <HydrateClient>
      <ErrorBoundary fallback={<CredentialsErrorView />}>
        <Suspense fallback={<CredentialsLoadingView />}>
          <Credentials />
        </Suspense>
      </ErrorBoundary>
    </HydrateClient>
  );
}
