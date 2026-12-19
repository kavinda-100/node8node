import axios from "axios";
import Handlebars from "handlebars";
import { decode } from "html-entities";
import { NonRetriableError } from "inngest";
import type { NodeExecutor } from "@/inngest/types";
import { resolveAICredential } from "./resolve-ai-credential";

type TelegramNodeData = {
  variableName?: string;
  chatId?: string;
  content?: string;
};

Handlebars.registerHelper(
  "json",
  (value) => new Handlebars.SafeString(JSON.stringify(value, null, 2)),
);

export const telegramNodeExecutor: NodeExecutor<TelegramNodeData> = async ({
  nodeId,
  credentialId,
  userId,
  context,
  step,
  data,
}) => {
  if (!data.variableName || !data.chatId || !data.content) {
    throw new NonRetriableError(
      `Telegram node ${nodeId} requires a variable name, chat ID, and message`,
    );
  }
  const chatId = decode(Handlebars.compile(data.chatId)(context)).trim();
  const content = decode(Handlebars.compile(data.content)(context));
  if (!chatId || !content.trim() || content.length > 4096) {
    throw new NonRetriableError(
      `Telegram node ${nodeId} requires a chat ID and a message between 1 and 4096 characters`,
    );
  }

  const result = await step.run(`telegram-message-${nodeId}`, async () => {
    const token = await resolveAICredential(
      credentialId,
      userId,
      "TELEGRAM",
      nodeId,
    );
    try {
      const response = await axios.post(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          chat_id: chatId,
          text: content,
        },
      );
      if (!response.data?.ok || !response.data.result) {
        throw new Error("Invalid Telegram response");
      }
      return response.data.result;
    } catch (error) {
      // Axios errors include the token in their request URL; never propagate them.
      const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;
      if (status && status >= 400 && status < 500 && status !== 429) {
        throw new NonRetriableError(
          `Telegram rejected the message (HTTP ${status}). Check the bot token, chat ID, and bot permissions.`,
        );
      }
      throw new Error(
        `Telegram message delivery failed${status ? ` (HTTP ${status})` : ""}. Please try again.`,
      );
    }
  });

  return {
    ...context,
    [data.variableName]: {
      telegramMessageSent: true,
      telegramResponse: result,
    },
  };
};
