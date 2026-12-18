# Execution migration notes

The execution migrations are tracked explicitly. Earlier project migrations are
still ignored, so a fresh database also needs the project's existing baseline;
these files alone do not reconstruct the entire database.

Do not edit an execution migration already recorded in `_prisma_migrations`.
Before deployment, inspect that table and the execution schema and back up the
database. If `20261218053110_add_indexs_to_execution_table` is pending and the
execution table contains rows, its required `executionId` column cannot be added
as written. Apply an equivalent staged migration through the database's normal
change process, then mark that exact migration as applied with
`prisma migrate resolve --applied 20261218053110_add_indexs_to_execution_table`.
Do not mark it applied until every operation below has succeeded:

1. Add `INITIAL` to `ExecutionStatus` and set the execution status default to it.
2. Drop `execution_id_workflowId_inngestEventId_key`.
3. Add nullable text column `executionId`, backfill it with a distinct value for
   every old row (for example `legacy-` followed by its primary key), and then
   make it `NOT NULL`. These historical IDs are not caller UUIDs.
4. Create the unique `execution_executionId_key`, the
   `execution_executionId_inngestEventId_idx`, and the unique
   `execution_id_workflowId_inngestEventId_executionId_key`, matching the
   original migration. Then apply the subsequent repair migration normally.

If the migration was already applied, do not backfill or resolve it again. The
repair migration converts valid stringified JSON objects and leaves malformed
or non-object values unchanged. Verify the migration history and actual schema
for each environment before using `prisma migrate deploy`.
