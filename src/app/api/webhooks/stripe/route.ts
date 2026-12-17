import { sendWorkflowExecution } from "@/inngest/utils";
import { type NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const url = new URL(request.url);
  const workflowId = url.searchParams.get("workflowId");
  const userId = url.searchParams.get("userId");

  if (!workflowId || !userId) {
    return NextResponse.json(
      { success: false, error: "Missing workflowId or userId" },
      { status: 400 },
    );
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("type" in body) ||
    typeof body.type !== "string" ||
    !("data" in body) ||
    !body.data ||
    typeof body.data !== "object" ||
    !("object" in body.data) ||
    !body.data.object ||
    typeof body.data.object !== "object" ||
    Array.isArray(body.data.object)
  ) {
    return NextResponse.json(
      { success: false, error: "Invalid Stripe event" },
      { status: 400 },
    );
  }

  // const object = body.data.object as Record<string, unknown>;
  // const customer = object.customer;
  // const customerId =
  //   typeof customer === "string"
  //     ? customer
  //     : customer && typeof customer === "object" && "id" in customer
  //       ? customer.id
  //       : undefined;

  try {
    await sendWorkflowExecution({
      workflowId,
      userId,
      executionId: crypto.randomUUID(),
      initialContext: {
        stripe: {
          eventId: body.id,
          eventType: body.type,
          timestamp: body.created,
          livemode: body.livemode,
          raw: body.data?.object,
        },
      },
    });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Stripe webhook error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process Stripe event" },
      { status: 500 },
    );
  }
}
