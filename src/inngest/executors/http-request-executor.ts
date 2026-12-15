import type { NodeExecutor } from "@/inngest/types";
import { NonRetriableError } from "inngest";
import axios from "axios";

type HttpRequestData = {
  variableName?: string;
  endpoint?: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  headers?: Record<string, string>;
  body?: string;
};

export const httpRequestExecutor: NodeExecutor<HttpRequestData> = async ({
  nodeId,
  context,
  step,
  data,
}) => {
  return step.run("http-request", async () => {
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
      const response = await axios.request({
        url: data.endpoint,
        method: data.method,
        headers: data.headers,
        data: ["POST", "PUT", "PATCH", "DELETE"].includes(data.method)
          ? data.body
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
