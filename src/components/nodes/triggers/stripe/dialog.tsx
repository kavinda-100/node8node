"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CheckIcon, CopyIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const StripeTriggerDialog = ({ open, onOpenChange }: Props) => {
  const { data: authUser, isPending } = authClient.useSession();
  const { workflowId } = useParams<{ workflowId: string }>();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  const baseUrl =
    process.env.NODE_ENV === "production"
      ? process.env.NEXT_PUBLIC_APP_URL!
      : process.env.NEXT_PUBLIC_NGROK_URL || "http://localhost:3000";
  const webhookUrl = authUser?.user.id
    ? `${baseUrl}/api/webhooks/stripe?${new URLSearchParams({ workflowId, userId: authUser.user.id })}`
    : "";

  const copyToClipboard = async () => {
    if (!webhookUrl) return;
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopied(true);
      toast.add({
        type: "success",
        title: "Copied to clipboard",
        description: "Webhook URL copied to clipboard",
      });
    } catch {
      toast.add({
        type: "error",
        title: "Failed to copy",
        description: "Could not copy the webhook URL to clipboard",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-auto min-w-50 md:min-w-150 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Stripe Trigger Configuration</DialogTitle>
          <DialogDescription>
            Configure this webhook URL in your Stripe Dashboard to trigger this
            workflow on payment events.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="stripe-webhook-url">Webhook URL</Label>
            <div className="flex gap-2">
              <Input
                id="stripe-webhook-url"
                value={webhookUrl}
                readOnly
                className="font-mono text-sm"
              />
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={copyToClipboard}
                disabled={isPending || !webhookUrl}
                aria-label={copied ? "Webhook URL copied" : "Copy webhook URL"}
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2 rounded-lg bg-muted p-4">
            <h4 className="text-sm font-medium">Setup instructions:</h4>
            <ol className="list-inside list-decimal text-sm text-muted-foreground">
              <li>Open your Stripe Dashboard</li>
              <li>Go to Developers → Webhooks</li>
              <li>Click &#34;Add endpoint&#34;</li>
              <li>Paste the webhook URL above</li>
              <li>
                Select events to listen for (e.g., payment_intent.succeeded)
              </li>
              <li>Save the endpoint</li>
            </ol>
          </div>

          <div className="flex flex-col gap-2 rounded-lg bg-muted p-4">
            <h4 className="text-sm font-medium">Available Variables</h4>
            <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
              <li>
                <code>{"{{stripe.amount}}"}</code> - Payment amount
              </li>
              <li>
                <code>{"{{stripe.currency}}"}</code> - Currency code
              </li>
              <li>
                <code>{"{{stripe.customerId}}"}</code> - Customer ID
              </li>
              <li>
                <code>{"{{json stripe.raw}}"}</code> - Full event data as JSON
              </li>
              <li>
                <code>{"{{stripe.eventType}}"}</code> - Event type (e.g.,
                payment_intent.succeeded)
              </li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
