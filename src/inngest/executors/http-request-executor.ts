import type { NodeExecutor } from "@/inngest/types";
import { NonRetriableError } from "inngest";
import axios from "axios";
import Handlebars from "handlebars";

type HttpRequestData = {
  variableName?: string;
  endpoint?: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  headers?: Record<string, string>;
  body?: string;
};

Handlebars.registerHelper("json", (ctx) => {
  const stringify = JSON.stringify(ctx, null, 2);
  return new Handlebars.SafeString(stringify);
});

export const httpRequestExecutor: NodeExecutor<HttpRequestData> = async ({
  nodeId,
  context,
  step,
  data,
}) => {
  return step.run(`http-request-${nodeId}`, async () => {
    if (!data.variableName) {
      throw new NonRetriableError(
        `Missing variableName in HTTP request node data for node ${nodeId}`,
      );
    }

    if (!data.endpoint || !data.method) {
      throw new NonRetriableError(
        `Missing endpoint or method in HTTP request node data for node ${nodeId}`,
      );
    }

    try {
      console.log({ endpoint: Handlebars.compile(data.endpoint)(context) });
      const resolvedBody = Handlebars.compile(data.body || "{}")(context);
      JSON.parse(resolvedBody); // Validate that the resolved body is valid JSON
      // console.log({ body: resolvedBody });

      const response = await axios.request({
        url: Handlebars.compile(data.endpoint)(context)
          .replace("'", "")
          .replace('"', ""),
        method: data.method,
        headers: data.headers,
        data: ["POST", "PUT", "PATCH", "DELETE"].includes(data.method)
          ? resolvedBody
          : undefined,
      });

      return {
        ...context,
        [data.variableName]: {
          httpResponse: {
            status: response.status,
            statusText: response.statusText,
            data: response.data,
          },
        },
      };
    } catch (error) {
      throw new NonRetriableError(
        `Error occurred while executing HTTP request for node ${nodeId}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  });
};
