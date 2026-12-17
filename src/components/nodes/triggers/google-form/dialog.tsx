"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { CheckIcon, CopyIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { generateGoogleFormScript } from "@/lib/google-form-scripts";
import React from "react";
import { authClient } from "@/lib/auth-client";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const GoogleFormTriggerDialog = ({ open, onOpenChange }: Props) => {
  const { data: authUser, isPending: isAuthPending } = authClient.useSession();
  const params = useParams();
  const workflowId = params.workflowId as string;
  const [webhookUrlCopied, setWebhookUrlCopied] = React.useState(false);
  const [scriptCopied, setScriptCopied] = React.useState(false);

  React.useEffect(() => {
    if (!webhookUrlCopied) return;
    const timeout = setTimeout(() => setWebhookUrlCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [webhookUrlCopied]);

  React.useEffect(() => {
    if (!scriptCopied) return;
    const timeout = setTimeout(() => setScriptCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [scriptCopied]);

  // Construct the webhook URL
  const baseUrl =
    process.env.NODE_ENV === "production"
      ? process.env.NEXT_PUBLIC_APP_URL!
      : process.env.NEXT_PUBLIC_NGROK_URL || "http://localhost:3000";
  const webhookUrl = `${baseUrl}/api/webhooks/google-form?workflowId=${workflowId}&userId=${authUser?.user.id}`;

  const copyToClipboard = async () => {
    if (isAuthPending) return;
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setWebhookUrlCopied(true);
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
      <DialogContent className={"w-auto min-w-50 md:min-w-150"}>
        <DialogHeader>
          <DialogTitle>Google Form Trigger Configuration</DialogTitle>
          <DialogDescription>
            Use this webhook URL in your Google Form&#39;s Apps Script to
            trigger this workflow when a form is submitted.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="webhook-url">Webhook URL</Label>
            <div className="flex gap-2">
              <Input
                id="webhook-url"
                value={webhookUrl}
                readOnly
                className="font-mono text-sm"
              />
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={copyToClipboard}
                aria-label={
                  webhookUrlCopied ? "Webhook URL copied" : "Copy webhook URL"
                }
                className={"cursor-pointer"}
              >
                {webhookUrlCopied ? <CheckIcon /> : <CopyIcon />}
              </Button>
            </div>
          </div>

          <div className="rounded-lg bg-muted p-4 space-y-2">
            <h4 className="font-medium text-sm">Setup instructions:</h4>
            <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Open your Google Form</li>
              <li>Click the three dots menu → Script editor</li>
              <li>Copy and paste the script below</li>
              <li>Replace WEBHOOK_URL with your webhook URL above</li>
              <li>Save and click &#34;Triggers&#34; → Add Trigger</li>
              <li>Choose: From form → On form submit → Save</li>
            </ol>
          </div>

          <div className="rounded-lg bg-muted p-4 space-y-3">
            <h4 className="font-medium text-sm">Google Apps Script:</h4>
            <Button
              type="button"
              variant="outline"
              className={"cursor-pointer"}
              onClick={async () => {
                if (isAuthPending) return;
                const script = generateGoogleFormScript(webhookUrl);
                try {
                  await navigator.clipboard.writeText(script);
                  setScriptCopied(true);
                  toast.add({
                    type: "success",
                    title: "Copied to clipboard",
                    description: "Google Apps Script copied to clipboard",
                  });
                } catch {
                  toast.add({
                    type: "error",
                    title: "Failed to copy",
                    description:
                      "Could not copy the Google Apps Script to clipboard",
                  });
                }
              }}
            >
              {scriptCopied ? (
                <CheckIcon data-icon="inline-start" />
              ) : (
                <CopyIcon data-icon="inline-start" />
              )}
              Copy Google Apps Script
            </Button>
            <p className="text-xs text-muted-foreground">
              This script includes your webhook URL and handles form submissions
            </p>
          </div>

          <div className="rounded-lg bg-muted p-4 space-y-2">
            <h4 className="font-medium text-sm">Available Variables</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{googleForm.respondentEmail}}"}
                </code>
                - Respondent&#39;s email
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{googleForm.responses['Question Name']}}"}
                </code>
                - Specific answer
              </li>
              <li>
                <code className="bg-background px-1 py-0.5 rounded">
                  {"{{json googleForm.responses}}"}
                </code>{" "}
                - All responses as JSON
              </li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
