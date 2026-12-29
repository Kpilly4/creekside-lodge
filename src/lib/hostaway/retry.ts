import { setTimeout as wait } from "node:timers/promises";
import { HostawayApiError } from "./errors";

/**
 * Hostaway: Retry Helpers.
 *
 * The API has tight account/IP rate limits.
 */

export type HostawayRetryOptions = {
  maxRetries?: number;
  baseDelayMs?: number;
};

export async function fetchHostawayWithRetry(
  input: RequestInfo | URL,
  init: RequestInit,
  options: HostawayRetryOptions = {},
) {
  const maxRetries = options.maxRetries ?? 2;
  const baseDelayMs = options.baseDelayMs ?? 1000;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const response = await fetch(input, { ...init, signal: init.signal ?? AbortSignal.timeout(20_000) });

    if (response.status !== 429 || attempt === maxRetries) {
      return response;
    }

    await response.body?.cancel();
    await wait(getHostawayRetryDelay(response, baseDelayMs, attempt), undefined, { signal: init.signal ?? undefined });
  }

  throw new HostawayApiError(
    "Hostaway retry loop exited unexpectedly.",
    { method: init.method || "GET", path: String(input) },
  );
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getHostawayRetryDelay(
  response: Response,
  baseDelayMs: number,
  attempt: number,
) {
  // Hostaway may tell us exactly how long to wait before retrying.
  const retryAfter = response.headers.get("retry-after");

  if (retryAfter) {
    const seconds = Number.parseInt(retryAfter, 10);
    if (Number.isFinite(seconds) && seconds > 0) {
      return Math.min(seconds * 1000, 5000);
    }
  }

  return baseDelayMs * 2 ** attempt;
}
