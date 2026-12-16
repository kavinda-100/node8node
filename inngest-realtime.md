# Inngest Realtime in the workflow editor

This document explains how node8node shows live node statuses while a workflow runs. The example workflow contains a
**Manual Trigger** connected to an **HTTP Request**. Both nodes use the same status infrastructure, even though their
executors do different work.

The implementation uses Inngest v4's built-in Realtime APIs. A workflow has one channel, and an open editor subscribes
once to its `nodeStatus` topic. Each message identifies the node and the application execution it belongs to. The editor
turns those messages into a map of statuses and passes the appropriate status to each node's existing indicator.

## How the pieces connect

```mermaid
sequenceDiagram
    participant Editor as Workflow editor
    participant API as Token route
    participant TRPC as Workflow tRPC
    participant Inngest as Inngest function
    participant Node as Node executor

    Editor->>API: POST workflowId for a subscription token
    API->>API: Authenticate and check workflow ownership
    API-->>Editor: Token for workflow channel and nodeStatus topic
    Editor->>Inngest: Subscribe to workflow channel
    Note over Editor: Enable Execute Workflow when connected
    Editor->>TRPC: Execute workflow with a new executionId
    TRPC->>TRPC: Authorize workflow and subscription
    TRPC->>Inngest: Send app/workflow.execute event
    loop Each sorted node
        Inngest-->>Editor: Publish nodeStatus: loading
        Inngest->>Node: Execute node with current context
        Node-->>Inngest: Updated context, or an error
        Inngest-->>Editor: Publish nodeStatus: success or error
        Editor->>Editor: Update the matching node indicator
    end
```

The publisher and subscriber use the same channel name, `workflow:<workflowId>`. A separate WebSocket or token request
is not needed for each node. Each open editor establishes its own subscription; reconnecting can request a fresh token.

## Main files

| Responsibility                                      | Source                                                                                                                           |
|-----------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------|
| Channel name and status message schema              | [Workflow channel](src/inngest/channels/workflow-channel.ts)                                                                     |
| Authentication, ownership check, and token creation | [Workflow token route](src/app/api/realtime/workflow/route.ts)                                                                   |
| Start button and execution ID                       | [Execute Workflow button](src/components/workflows/execute-workflow-button.tsx)                                                  |
| Authorized execution request and event sending      | [Workflow router](src/trpc/routers/workflow-router.ts)                                                                           |
| Load, order, and execute nodes; publish statuses    | [Workflow function](src/inngest/functions/workflows/index.ts)                                                                    |
| Map node types to executors                         | [Executor registry](src/inngest/executors/executor-registry.ts)                                                                  |
| Subscribe and derive node statuses                  | [Workflow realtime provider](src/components/workflows/workflow-realtime-provider.tsx)                                            |
| Render node status borders and icons                | [Status indicator](src/components/react-flow/node-status-indicator.tsx) and [base node](src/components/react-flow/base-node.tsx) |

The [Inngest route](src/app/api/inngest/route.ts) serves the workflow function using the
shared [Inngest client](src/inngest/client.ts).

## 1. Define a workflow channel

The [channel definition](src/inngest/channels/workflow-channel.ts) is shared between server and client code:

```ts
export const nodeStatusSchema = z.object({
  nodeId: z.string(),
  executionId: z.string(),
  status: z.enum(["loading", "success", "error"]),
});

export const workflowChannel = realtime.channel({
  name: ({ workflowId }: { workflowId: string }) => `workflow:${workflowId}`,
  topics: {
    nodeStatus: { schema: nodeStatusSchema },
  },
});
```

`workflowId` scopes the channel to a workflow. The `nodeId` selects the node whose indicator should change;
`executionId` identifies the application execution whose updates the editor is displaying. `status` describes the node
transition.

`initial` is a UI-only fallback when the editor has no status for a node. It is not published by this topic. The Zod
schema is also used by the provider when reading messages.

## 2. Authorize and connect the editor

The [workflow editor](src/components/workflows/workflow-editor.tsx) wraps its canvas in `WorkflowRealtimeProvider`,
passing the current `workflowId`. The provider calls `useRealtime` once with the workflow channel and the `nodeStatus`
topic.

The hook's token factory sends `POST /api/realtime/workflow` with the workflow ID.
The [route handler](src/app/api/realtime/workflow/route.ts):

1. Reads the session from the request headers and returns `401` if there is no session.
2. Validates the workflow ID and returns `400` for an invalid body.
3. Looks up the workflow using both its ID and the signed-in user's ID, returning `404` if it is unavailable to that
   user.
4. Calls `getClientSubscriptionToken` for that workflow channel and the `nodeStatus` topic, and returns the token with
   `Cache-Control: no-store`.

The channel name routes messages; it is not an authorization check. The server-side ownership lookup controls who can
obtain a token. The token factory runs again when the hook reconnects, so it can obtain a fresh token.

The provider sets `autoCloseOnTerminal: false` to keep listening for subsequent executions and `pauseOnHidden: false` to
continue listening when the editor tab is hidden. Connection errors are logged to the browser console. The Execute
Workflow button is disabled until `connectionStatus` is `open`, reducing the chance of missing the first update.

## 3. Start an execution

When the user clicks **Execute Workflow**, the [button](src/components/workflows/execute-workflow-button.tsx) creates an
ID with `crypto.randomUUID()` and calls `beginExecution(executionId)`. The provider selects that ID and resets its
retained messages. The button then invokes the workflow execution mutation with the workflow ID and execution ID.

The [tRPC mutation](src/trpc/routers/workflow-router.ts) validates both IDs, uses `premiumProcedure`, and verifies that
the workflow belongs to the authenticated user. It sends an `app/workflow.execute` event containing `workflowId`, the
session's `userId`, and `executionId`.

The execution ID is generated by the application to correlate UI messages with the execution started from that editor.
It is distinct from an Inngest function run ID. After `beginExecution`, the provider ignores status messages with a
different execution ID, preventing another overlapping run's updates from being mixed into the selected one. Before an
execution ID is selected, the provider accepts messages received on the workflow channel.

## 4. Prepare and execute nodes

The [workflow function](src/inngest/functions/workflows/index.ts) receives the event and requires `workflowId`,
`userId`, and `executionId`. Its `prepare-workflows` step loads the workflow, nodes, and connections using both workflow
and user IDs. It then calls `topologicalSort` from the [workflow utilities](src/inngest/utils.ts) to determine the order
in which nodes run.

The function starts with `event.data.initialContext || {}` and iterates through the sorted nodes. For each node, it:

1. Publishes `loading` with a node-specific durable step ID, such as `node-<nodeId>-loading`.
2. Resolves the executor from the registry and invokes it with the node data, IDs, current context, and Inngest step
   tools.
3. Publishes `success` after the executor returns and uses the returned context for the next node.
4. If the executor throws, publishes `error` and rethrows the error; the loop does not continue to later nodes in that
   attempt.

The publish calls use `step.realtime.publish` as separate steps outside the executor's `step.run`. Their unique IDs
distinguish nodes and transitions in the execution. Inngest memoizes completed durable steps on replay; that does not
guarantee delivery to a browser that was disconnected when a message was published.

### Manual Trigger

The registry maps `MANUAL_TRIGGER` to the [manual trigger executor](src/inngest/executors/manual-trigger-executor.ts).
Its `manual-trigger` step returns the current context unchanged. The common workflow loop publishes its loading and
success statuses around that executor, so the trigger can use the same indicator system as execution nodes.

### HTTP Request

The registry maps `HTTP_REQUEST` to the [HTTP request executor](src/inngest/executors/http-request-executor.ts). Its
durable step is named `http-request-<nodeId>`. It requires a variable name, endpoint, and method; resolves the endpoint
and body with Handlebars using the current context; validates the resolved body as JSON; and makes the request with
Axios.

On success, the executor returns the previous context plus the response under the configured variable name. For a
variable named `api`, its shape is:

```ts
{
  ...context,
  api: {
    httpResponse: {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
    },
  },
}
```

This makes the response available to downstream nodes through workflow context. Missing required configuration or
request processing failures produce a `NonRetriableError`; the surrounding workflow loop publishes the node's error
status before rethrowing. The HTTP executor itself does not create a channel or publish statuses.

## 5. Turn messages into indicators

`useRealtime` provides the provider with `messages.all`. The provider iterates through those messages in order,
validates `nodeStatus` payloads, filters them by the selected execution ID when one exists, and builds a map keyed by
node ID. A later message for the same node replaces its earlier status in that map.

The provider exposes this map through
`useWorkflowRealtime`. [BaseTriggerNode](src/components/nodes/triggers/bease-trigger-node.tsx)
and [BaseExecutionNode](src/components/nodes/executions/base-execution-node.tsx) each read `statuses[id]` and default to
`initial`. They pass the value to `NodeStatusIndicator` for the border and to `BaseNode` for the small status icon.
Consequently, individual node components do not need their own subscriptions.

For the example workflow, the UI can receive these messages in sequence:

```text
{ nodeId: "manual-id", executionId: "execution-id", status: "loading" }
{ nodeId: "manual-id", executionId: "execution-id", status: "success" }
{ nodeId: "http-id",   executionId: "execution-id", status: "loading" }
{ nodeId: "http-id",   executionId: "execution-id", status: "success" }
```

If the HTTP executor fails, its final message is `error` instead of `success`. A fast node may complete before its
loading animation is noticeable.

## Adding another node type

Implement the node's `NodeExecutor`, register it for the appropriate node type in
the [executor registry](src/inngest/executors/executor-registry.ts), and use the shared base trigger or execution
component for its UI. The workflow loop handles the common status messages; the executor should return the context
needed by subsequent nodes or throw when execution fails.

Several registry entries currently point to the manual trigger executor as placeholders. A registry entry by itself does
not mean that node's actual integration is implemented.

## Current behavior and limits

- Realtime updates are live messages, not a persisted execution history. A reload or disconnection can leave the editor
  without updates sent while it was offline. Keeping the tab connected while hidden does not eliminate network
  interruptions.
- The provider uses `historyLimit: null`; retained messages remain in browser memory until `reset()` is called or the
  provider unmounts. Starting a manual execution calls `reset()`.
- The execute button waits for the connection to open. A subscription failure keeps it disabled, and the provider logs
  the error in the browser console.
- The application execution ID filters updates after the user starts a run in that editor. Before a run is selected,
  messages from the workflow channel are accepted without that filter.
- The current function executes the sorted node list in a loop; the status channel does not introduce parallel node
  execution.

## Run and troubleshoot locally

With the project's dependencies, database, authentication, and subscription access configured, start the app and the
Inngest Dev Server in separate terminals:

```bash
pnpm dev
```

```bash
pnpm inngest:dev
```

The app's `dev` script sets `INNGEST_DEV=1`. The Inngest route is `/api/inngest`, and the local Dev Server UI is
normally available at `http://localhost:8288`. Open a saved workflow containing a manual trigger and an HTTP request,
wait for the editor to connect, and execute it. Inspect the run's loading, request, and success or error steps in the
Dev Server.

If indicators do not update:

1. Check the browser console for `Workflow realtime subscription failed` and inspect the `/api/realtime/workflow`
   request. A `401` means no session; a `404` means the workflow was not found for that user.
2. Check that the Inngest Dev Server is running and that the app is registered at `/api/inngest`. Inspect the run to see
   whether its status publish steps completed.
3. Confirm that the channel uses the same workflow ID on both sides and that messages carry the execution ID selected by
   the editor.
4. Remember that an update published before connection or during a disconnect may not appear after reconnecting.

## Inngest references

- [Realtime overview](https://www.inngest.com/docs/realtime/overview)
- [Channels and topics](https://www.inngest.com/docs/realtime/channels-and-topics)
- [Subscription tokens](https://www.inngest.com/docs/realtime/guides/subscription-tokens)
- [Publishing reference](https://www.inngest.com/docs/reference/typescript/realtime/publishing)
- [useRealtime reference](https://www.inngest.com/docs/reference/typescript/realtime/use-realtime)
- [Realtime troubleshooting](https://www.inngest.com/docs/realtime/troubleshooting)
