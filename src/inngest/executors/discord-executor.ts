import Handlebars from "handlebars";
import { NodeExecutor } from "@/inngest/types";
import { NonRetriableError } from "inngest";
import { decode } from "html-entities";
import axios from "axios";

type DiscordNodeData = {
  variableName?: string;
  webhookUrl?: string;
  content?: string;
  botUserName?: string;
};

Handlebars.registerHelper("json", (ctx) => {
  const stringify = JSON.stringify(ctx, null, 2);
  return new Handlebars.SafeString(stringify);
});

export const discordNodeExecutor: NodeExecutor<DiscordNodeData> = async ({
  nodeId,
  context,
  step,
  data,
}) => {
  if (!data.variableName) {
    throw new NonRetriableError(
      `Missing variableName in Discord node data for node ${nodeId}`,
    );
  }
  if (!data.content) {
    throw new NonRetriableError(
      `Missing content in Discord node data for node ${nodeId}`,
    );
  }
  if (!data.botUserName) {
    throw new NonRetriableError(
      `Missing botUserName in Discord node data for node ${nodeId}`,
    );
  }

  const content = decode(Handlebars.compile(data.content)(context));
  const userName = decode(Handlebars.compile(data.botUserName)(context)); // botUserName

  const result = await step.run(`discord-webhook-${nodeId}`, async () => {
    if (!data.webhookUrl) {
      throw new NonRetriableError(
        `Missing webhookUrl in Discord node data for node ${nodeId}`,
      );
    }

    const response = await axios.post(data.webhookUrl, {
      content: content.slice(0, 2000), // Discord has a limit of 2000 characters for message content
      username: userName,
    });

    return response.data;
  });

  return {
    ...context,
    [data.variableName]: {
      discordMessageSent: true,
      discordResponse: result,
    },
  };
};
