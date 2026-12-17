CREATE TYPE "CredentialProvider" AS ENUM ('GEMINI', 'OPENAI', 'ANTHROPIC');

ALTER TABLE "credential"
    ADD COLUMN "provider" "CredentialProvider";
