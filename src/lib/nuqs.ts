import { parseAsInteger, parseAsString, createLoader } from "nuqs/server";
import { PAGINATION } from "@/configs/constants";

export const workflowParams = {
  page: parseAsInteger
    .withDefault(PAGINATION.DEFAULT_PAGE_NUMBER)
    .withOptions({ clearOnDefault: true }),
  limit: parseAsInteger
    .withDefault(PAGINATION.DEFAULT_LIMIT)
    .withOptions({ clearOnDefault: true }),
  search: parseAsString.withDefault("").withOptions({ clearOnDefault: true }),
};

export const workflowParamsLoader = createLoader(workflowParams);

export const credentialParams = { ...workflowParams };
export const credentialParamsLoader = createLoader(credentialParams);

export const executionParams = {
  page: workflowParams.page,
  limit: workflowParams.limit,
};
export const executionParamsLoader = createLoader(executionParams);
