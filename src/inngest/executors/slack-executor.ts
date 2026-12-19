import axios from "axios";
import Handlebars from "handlebars";
import { decode } from "html-entities";
import { NonRetriableError } from "inngest";
import { NodeExecutor } from "@/inngest/types";

type SlackNodeData = {
  variableName?: string;
  webhookUrl?: string;
  content?: string;
};

Handlebars.registerHelper("json", (value) => {
  return new Handlebars.SafeString(JSON.stringify(value, null, 2));
});

export const slackNodeExecutor: NodeExecutor<SlackNodeData> = async ({
  nodeId,
  context,
  step,
  data,
}) => {
  if (!data.variableName) {
    throw new NonRetriableError(
      `Missing variableName in Slack node data for node ${nodeId}`,
    );
  }
  if (!data.content) {
    throw new NonRetriableError(
      `Missing content in Slack node data for node ${nodeId}`,
    );
  }
  if (!data.webhookUrl) {
    throw new NonRetriableError(
      `Missing webhookUrl in Slack node data for node ${nodeId}`,
    );
  }

  const content = decode(Handlebars.compile(data.content)(context));
  const webhookUrl = data.webhookUrl;
  const result = await step.run(`slack-webhook-${nodeId}`, async () => {
    const response = await axios.post(webhookUrl, { content: content });
    return response.data;
  });

  return {
    ...context,
    [data.variableName]: { slackMessageSent: true, slackResponse: result },
  };
};
