import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { HydrateClient } from "@/trpc/server";
import CredentialDetail, {
  CredentialErrorView,
  CredentialLoadingView,
} from "@/components/credentials/credential-detail";
import { prefetchOneCredential } from "./prefetch";

type Props = { params: Promise<{ credentialId: string }> };

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<CredentialLoadingView />}>
      <CredentialPage params={params} />
    </Suspense>
  );
}

async function CredentialPage({ params }: Props) {
  const { credentialId } = await params;
  prefetchOneCredential({ credentialId });
  return (
    <HydrateClient>
      <ErrorBoundary fallback={<CredentialErrorView />}>
        <Suspense fallback={<CredentialLoadingView />}>
          <CredentialDetail credentialId={credentialId} />
        </Suspense>
      </ErrorBoundary>
    </HydrateClient>
  );
}
