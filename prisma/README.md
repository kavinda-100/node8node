# Prisma 7

The active schema is `schema.prisma`. Edit it, then run `pnpm db:generate` to regenerate the client. The client is also
generated after dependency installation and is imported through `src/lib/prisma.ts`.

Set `DATABASE_URL` to the PostgreSQL connection URL in `../.env`. For Neon, use a direct (non-pooler) connection in
`DIRECT_URL` for Prisma CLI commands when available; application queries use `DATABASE_URL`.

For a new, empty development database, create and apply the first migration with `pnpm db:migrate --name init`. Commit
the resulting `` directory. Deploy committed migrations with `pnpm db:deploy`. `pnpm db:push` is available for
development databases where migration history is not needed.

If the database already contains tables or data, inspect and baseline its schema before applying migrations; do not
assume it is empty. Better Auth is not installed yet.
