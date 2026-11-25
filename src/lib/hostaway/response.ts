import { HostawayApiError } from "./errors";
import type {
  HostawayRequestContext,
  HostawayResponse,
  HostawayPagination,
} from "./types";

/**
 * Hostaway: Response Parser
 *
 * Hostaway wraps most API responses in `{ status, result, ...pagination }`,
 * so callers should never consume raw JSON directly.
 */

export function parseHostawayResponse<T>(
  body: unknown,
  request: HostawayRequestContext,
) {
  if (!isHostawayResponseBody(body)) {
    throw new HostawayApiError(
      "Hostaway returned an invalid response body.",
      request,
      body,
    );
  }

  const response = body as HostawayResponse<T>;

  if (response.status === "fail") {
    throw new HostawayApiError(
      buildHostawayFailureMessage(response),
      request,
      body,
    );
  }

  if (response.status !== "success") {
    throw new HostawayApiError(
      "Hostaway returned an unexpected response status.",
      request,
      body,
    );
  }

  return {
    result: response.result as T,
    pagination: readHostawayPagination(response),
  };
}

export function readHostawayPagination(
  response: Partial<HostawayResponse<unknown>>,
): HostawayPagination {
  return {
    limit: normalizePaginationNumber(response.limit),
    offset: normalizePaginationNumber(response.offset),
    count: normalizePaginationNumber(response.count),
    page: normalizePaginationNumber(response.page),
    totalPages: normalizePaginationNumber(response.totalPages),
  };
}

function buildHostawayFailureMessage(response: HostawayResponse<unknown>) {
  if (typeof response.result === "string" && response.result.trim()) {
    return response.result;
  }

  if (typeof response.message === "string" && response.message.trim()) {
    return response.message;
  }

  return "Hostaway request failed.";
}

function normalizePaginationNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function isHostawayResponseBody(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
