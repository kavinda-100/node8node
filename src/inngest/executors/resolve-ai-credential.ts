import { CredentialProvider, CredentialType } from "@/generated/prisma/enums";
import { decryptCredential } from "@/lib/credential-crypto";
import { db } from "@/lib/prisma";
import { NonRetriableError } from "inngest";

export async function resolveAICredential(
  credentialId: string | null | undefined,
  userId: string,
  provider: CredentialProvider,
  nodeId: string,
): Promise<string> {
  if (!credentialId)
    throw new NonRetriableError(
      `Select a ${provider} credential for node ${nodeId}`,
    );
  const credential = await db.credential.findFirst({
    where: { id: credentialId, userId, type: CredentialType.API_KEY, provider },
    select: { value: true },
  });
  if (!credential)
    throw new NonRetriableError(
      `The credential for node ${nodeId} is unavailable or incompatible`,
    );
  try {
    return decryptCredential(credential.value);
  } catch {
    throw new NonRetriableError(
      `Unable to decrypt the credential for node ${nodeId}`,
    );
  }
}
