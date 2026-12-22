<div align="center">

# node8node

**Connect your tools. Build workflows. See every step.**

A visual workflow automation application for connecting triggers, APIs, AI models, and messaging services.

[Getting started](#getting-started) · [Features](#features) · [Tech stack](#tech-stack) · [Realtime guide](inngest-realtime.md)

</div>

![node8node workflow editor in dark mode](public/ui/workflow-editor-dark-mode.png)

## Overview

node8node lets you build workflows on a node-based canvas and run them in response to manual actions or external events.
Connect a trigger to execution nodes, configure each step, and inspect the results as data moves through the workflow.
Inngest runs the workflow in the background, while realtime updates show node status in the editor and execution history
provides a record to inspect later.

## Features

- **Visual workflow editor** — connect and configure nodes on an interactive canvas.
- **Multiple triggers** — start workflows manually, from Google Forms submissions, or from Stripe events.
- **Actions and integrations** — make HTTP requests, generate text with OpenAI, Anthropic, or Gemini, and send messages
  through Slack, Discord, or Telegram.
- **Credentials** — save provider credentials for use in workflows; sensitive values are encrypted before storage.
- **Execution visibility** — follow node status in the editor and inspect workflow execution history and results.
- **Accounts and access** — sign in with email and password or configured Google and GitHub OAuth providers. Polar
  handles subscription-related features.
- **Light and dark themes** — work in the theme that suits you.

## Screenshots

<details>
<summary>Workflow editor — light theme</summary>

![Workflow editor in light mode](public/ui/workflow-editor-light-mode.png)

</details>

<details>
<summary>Credentials — dark and light themes</summary>

![Credentials in dark mode](public/ui/credentials-dark-mode.png)

![Credentials in light mode](public/ui/credentials-light-mode.png)

</details>

<details>
<summary>Execution results — dark and light themes</summary>

![Execution result in dark mode](public/ui/execution-result-dark-mode.png)

![Execution result in light mode](public/ui/execution-result-light-mode.png)

</details>

<details>
<summary>Inngest development dashboard</summary>

![Inngest development dashboard](public/ui/inggest-dashbord.png)

</details>

## Tech stack

| Area                            | Technology                                      |
|---------------------------------|-------------------------------------------------|
| Application                     | Next.js, React, TypeScript                      |
| UI and workflow canvas          | Tailwind CSS, shadcn/ui, React Flow             |
| API and client data             | tRPC, TanStack Query, Zod                       |
| Database                        | PostgreSQL, Prisma                              |
| Authentication and billing      | Better Auth, Polar                              |
| Workflow execution and realtime | Inngest                                         |
| AI integrations                 | Vercel AI SDK, OpenAI, Anthropic, Google Gemini |
| Monitoring                      | Sentry                                          |

## Getting started

### Prerequisites

- Node.js compatible with the installed Next.js and Prisma versions.
- [pnpm](https://pnpm.io/installation); this repository specifies pnpm **12.2.1**.
- PostgreSQL **15 or newer** and a database for node8node.
- A [Polar sandbox](https://sandbox.polar.sh/) account and access token for account and subscription integration.
  Sign-up creates a Polar customer, and premium operations check subscription state.
- An internet connection for installing dependencies and running the Inngest CLI.

### 1. Clone and install

```bash
git clone https://github.com/kavinda-100/node8node.git
cd node8node
pnpm install
```

Installation generates the Prisma client through the `postinstall` script.

### 2. Configure the environment

Copy the example file and edit the values for your environment:

```bash
cp .env.example .env
```

| Variable                    | Purpose                                                                                                              |
|-----------------------------|----------------------------------------------------------------------------------------------------------------------|
| `DATABASE_URL`              | PostgreSQL connection URL used by the application and, by default, Prisma CLI.                                       |
| `DIRECT_URL`                | Optional direct database connection used by Prisma CLI when set; useful when the application URL points to a pooler. |
| `BETTER_AUTH_SECRET`        | Secret used by Better Auth. Set a strong, unique random value.                                                       |
| `BETTER_AUTH_URL`           | Application origin for authentication, typically `http://localhost:3000`.                                            |
| `NEXT_PUBLIC_APP_URL`       | Public application origin, typically `http://localhost:3000` for local development.                                  |
| `CREDENTIAL_ENCRYPTION_KEY` | A 32-byte key encoded as 64 hexadecimal characters for saved credentials.                                            |
| `POLAR_ACCESS_TOKEN`        | Polar sandbox access token for local authentication and subscription integration.                                    |

Generate a credential encryption key with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Store this key securely and keep it consistent across restarts and instances. Losing or changing it makes existing
encrypted credentials unreadable unless they are migrated with the original key. Keep `.env` and other secrets out of
version control.

The Polar integration uses the sandbox in development and has a product ID configured in `src/lib/auth.ts`. Checkout
requires a product that exists in your Polar environment; update that configuration for your own sandbox when testing
billing. An active subscription is required for premium operations.

### 3. Prepare the database

For a new, empty **development** database, create the tables from the current
Prisma schema:

```bash
pnpm db:push
```

The tracked migrations do not include the complete initial database baseline, so
`pnpm db:deploy` alone cannot initialize a fresh clone. `db:push` does not create
migration history; do not use it as a substitute for a reviewed migration process
on an existing or production database. For an existing database, inspect its
schema and migration history first. See the [execution migration notes](prisma/EXECUTION_MIGRATIONS.md)
for compatibility and backfill considerations. The schema is in
`prisma/schema.prisma`, and Prisma CLI uses `DIRECT_URL` when provided.

### 4. Start the application and Inngest

Run the app in one terminal:

```bash
pnpm dev
```

Run the Inngest development server in another:

```bash
pnpm inngest:dev
```

Open [http://localhost:3000](http://localhost:3000). The Inngest Dev Server UI is normally available
at [http://localhost:8288](http://localhost:8288); the application exposes its Inngest handler at `/api/inngest`. The
app's development script sets `INNGEST_DEV=1`.

Create an account, configure any required subscription access, and create a workflow with a manual trigger to get
started. Add execution nodes, save the workflow, and run it from the editor. You can inspect the run in the application
and the Inngest dashboard.

## Optional integrations

### Google and GitHub sign-in

Set the credentials for the providers you want to use:

```dotenv
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```

Register `<BETTER_AUTH_URL>/api/auth/callback/google` and/or `<BETTER_AUTH_URL>/api/auth/callback/github` as the
provider callback URLs. Restart the application after changing environment variables. Email and password sign-in is also
enabled.

### AI and messaging

Create provider credentials in the application and select them in the corresponding nodes. OpenAI, Anthropic, Gemini,
and Telegram use saved credentials; Slack and Discord nodes use their respective webhook configurations. The node
dialogs contain integration-specific setup guidance. The example environment file also lists AI API key variables, but
the workflow AI nodes use selected saved credentials.

### Webhook triggers and public URLs

Google Forms and Stripe need to reach the application from outside your machine. Use a public HTTPS tunnel for local
testing and set `NEXT_PUBLIC_NGROK_URL` to its public origin; `NGROK_DOMAIN` also configures the trusted origin.
Configure the trigger using the URL and instructions in its node dialog. For deployed environments, set
`NEXT_PUBLIC_APP_URL` to the public application origin.

The provided `pnpm ngrok:dev` script contains a project-specific ngrok URL; configure your own tunnel and domain before
using it. The current Stripe endpoint does not verify webhook signatures, so treat its URL as sensitive and account for
that limitation when exposing it.

### Sentry

Sentry is integrated for monitoring. Configure Sentry for your environment if you want to use it; `SENTRY_AUTH_TOKEN` in
the example environment file is used for the build integration.

## Realtime execution

The editor subscribes to workflow node status updates through Inngest Realtime. These updates are live messages;
execution history is stored separately, so messages missed while disconnected are not guaranteed to reappear. For the
end-to-end flow, authorization, examples, and troubleshooting,
read [Inngest Realtime in the workflow editor](inngest-realtime.md).

## Useful commands

| Command                                 | Description                                                                                |
|-----------------------------------------|--------------------------------------------------------------------------------------------|
| `pnpm dev`                              | Start the Next.js development server with Inngest development mode enabled.                |
| `pnpm inngest:dev`                      | Start the Inngest Dev Server.                                                              |
| `pnpm dev:all`                          | Start Next.js, Inngest, and the configured ngrok command using mprocs.                     |
| `pnpm build` / `pnpm start`             | Build and start the production application.                                                |
| `pnpm lint`                             | Run ESLint.                                                                                |
| `pnpm format:check` / `pnpm format:fix` | Check or apply Prettier formatting.                                                        |
| `pnpm db:generate`                      | Generate the Prisma client.                                                                |
| `pnpm db:migrate`                       | Create and apply development migrations.                                                   |
| `pnpm db:deploy`                        | Apply committed migrations.                                                                |
| `pnpm db:studio`                        | Open Prisma Studio.                                                                        |
| `pnpm db:push`                          | Push the schema without creating a migration; intended for suitable development databases. |
| `pnpm db:reset`                         | Reset the database and reapply migrations; **this deletes its data**.                      |
