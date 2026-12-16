import { auth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { inngest } from "@/inngest/client";
import { workflowChannel } from "@/inngest/channels/workflow-channel";
import { getClientSubscriptionToken } from "inngest/react";
import { z } from "zod";

const requestSchema = z.object({ workflowId: z.string().min(1) });

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session)
    return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body: unknown = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid workflow ID" }, { status: 400 });
  }

  try {
    const workflow = await db.workflow.findUnique({
      where: { id: parsed.data.workflowId, userId: session.user.id },
      select: { id: true },
    });
    if (!workflow)
      return Response.json({ error: "Workflow not found" }, { status: 404 });

    const token = await getClientSubscriptionToken(inngest, {
      channel: workflowChannel({ workflowId: workflow.id }),
      topics: ["nodeStatus"],
    });
    return Response.json(token, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Failed to create workflow realtime token:", error);
    return Response.json(
      { error: "Unable to create realtime token" },
      { status: 500 },
    );
  }
}
