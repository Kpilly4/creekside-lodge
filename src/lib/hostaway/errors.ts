import type { HostawayRequestContext } from "./types";

/**
 * Hostaway Errors.
 *
 *  - Internal errors retain request context for debugging
 *  - API routes expose a safe response shape without creds or access tokens.
 */

export class HostawayApiError extends Error {
  readonly request: HostawayRequestContext;
  readonly body?: unknown;

  constructor(
    message: string,
    request: HostawayRequestContext,
    body?: unknown,
  ) {
    super(message);
    this.name = "HostawayApiError";
    this.request = request;
    this.body = body;
  }
}

export function createHostawayErrorResponse(error: unknown) {
  if (error instanceof HostawayApiError) {
    const status = error.request.status ?? 500;

    return {
      status: status >= 400 ? status : 500,
      body: {
        error: error.message,
        request: error.request,
      },
    };
  }

  if (error instanceof Error) {
    return {
      status: 500,
      body: {
        error: error.message,
      },
    };
  }

  return {
    status: 500,
    body: {
      error: "Unknown Hostaway error.",
    },
  };
}
