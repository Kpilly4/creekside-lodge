import "server-only";

import { getHostawayConfig, type HostawayConfig } from "./config";
import { HostawayApiError } from "./errors";
import { buildHostawaySearchParams, type HostawayQuery } from "./query";
import { fetchHostawayWithRetry, sleep } from "./retry";
import { parseHostawayResponse } from "./response";
import type { HostawayTokenResponse } from "./types";

/**
 * Hostaway Client.
 *
 * Owns: token generation, token reuse, request signing, retry behavior, &
 * response parsing.
 */

type CachedToken = {
  token: string;
  expiresAt: number;
};

type HostawayRequestOptions = {
  signal?: AbortSignal;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  query?: HostawayQuery;
  body?: unknown;
  cache?: RequestCache;
  /**
   * Seconds to cache this response for. Opt-in: callers that omit it keep the
   * `no-store` default, which is what the booking-critical paths want.
   */
  revalidate?: number;
};

const TOKEN_REFRESH_BUFFER_MS = 60_000;
const TOKEN_SETTLE_DELAY_MS = 1000;

/**
 * Hostaway issues 2-year tokens, so a day of caching is well inside the
 * lifetime. This must not be `no-store`: one uncached fetch in a render opts
 * the whole route out of static generation, which would keep the listing pages
 * dynamic no matter what the listing fetch asks for.
 */
const TOKEN_REVALIDATE_SECONDS = 60 * 60 * 24;

let cachedToken: CachedToken | null = null;
let pendingTokenRequest: Promise<string> | null = null;

/* ---------- Auth Requests ---------- */

export async function hostawayRequest<T>(
  path: string,
  options: HostawayRequestOptions = {},
) {
  const config = getHostawayConfig();
  const method = options.method ?? "GET";
  const token = await waitForToken(getHostawayAccessToken(config), options.signal);
  const url = createHostawayUrl(config.baseUrl, path, options.query);

  // `cache` and `next.revalidate` are mutually exclusive in Next's fetch.
  const cacheOptions =
    options.revalidate === undefined
      ? { cache: options.cache ?? ("no-store" as RequestCache) }
      : { next: { revalidate: options.revalidate } };

  const send = (bearer: string) => fetchHostawayWithRetry(url, {
    ...cacheOptions,
    signal: options.signal,
    method,
    headers: {
      Authorization: `Bearer ${bearer}`,
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  let response = await send(token);
  // One refresh only. A rejected token must bypass the cached token response.
  // A supplied access token remains the operator's explicit configuration.
  if (response.status === 401 && !config.accessToken) {
    await response.body?.cancel();
    cachedToken = null;
    pendingTokenRequest ??= requestFreshAccessToken(config, true).finally(() => {
      pendingTokenRequest = null;
    });
    response = await send(await waitForToken(pendingTokenRequest, options.signal));
  }

  const request = { method, path, status: response.status };
  const body = await readJsonResponse(response, request);

  if (!response.ok) {
    throw new HostawayApiError(
      `Hostaway request failed with HTTP ${response.status}.`,
      request,
      body,
    );
  }

  return parseHostawayResponse<T>(body, request);
}

/* ---------- Access Token Lifecycle ---------- */

// Token issuance is shared. An individual booking can stop waiting without
// cancelling the token request for other guests.
function waitForToken(pending: Promise<string>, signal?: AbortSignal) {
  if (!signal) return pending;
  return new Promise<string>((resolve, reject) => {
    const cancel = () => reject(signal.reason);
    if (signal.aborted) cancel();
    else signal.addEventListener("abort", cancel, { once: true });
    pending.then(resolve, reject).finally(() => signal.removeEventListener("abort", cancel));
  });
}

export async function getHostawayAccessToken(config = getHostawayConfig()) {
  if (config.accessToken) {
    return config.accessToken;
  }

  if (cachedToken) {
    const cachedTokenIsFresh =
      cachedToken.expiresAt > Date.now() + TOKEN_REFRESH_BUFFER_MS;

    if (cachedTokenIsFresh) {
      return cachedToken.token;
    }
  }

  // Avoid generating duplicate tokens when multiple server requests start cold.
  pendingTokenRequest ??= requestFreshAccessToken(config).finally(() => {
    pendingTokenRequest = null;
  });

  return pendingTokenRequest;
}

async function requestFreshAccessToken(config: HostawayConfig, forceRefresh = false) {
  const url = `${config.baseUrl}/accessTokens`;
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: config.accountId,
    client_secret: config.apiKey,
    scope: "general",
  });

  const response = await fetchHostawayWithRetry(url, {
    method: "POST",
    ...(forceRefresh ? { cache: "no-store" as const } : { next: { revalidate: TOKEN_REVALIDATE_SECONDS } }),
    headers: {
      "Cache-Control": "no-cache",
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body,
  });

  const request = {
    method: "POST",
    path: "/accessTokens",
    status: response.status,
  };
  const tokenBody = await readJsonResponse<HostawayTokenResponse>(
    response,
    request,
  );

  if (!response.ok || !tokenBody.access_token) {
    throw new HostawayApiError(
      `Unable to generate Hostaway access token. HTTP ${response.status}.`,
      request,
      tokenBody,
    );
  }

  cachedToken = {
    token: tokenBody.access_token,
    expiresAt: Date.now() + tokenBody.expires_in * 1000,
  };

  // Hostaway asks clients to wait briefly before using a fresh token.
  await sleep(TOKEN_SETTLE_DELAY_MS);

  return cachedToken.token;
}

/* ---------- Helpers ---------- */

async function readJsonResponse<T = unknown>(
  response: Response,
  request: { method: string; path: string; status?: number },
) {
  try {
    return (await response.json()) as T;
  } catch (error) {
    throw new HostawayApiError(
      "Hostaway returned invalid JSON.",
      request,
      error,
    );
  }
}

function createHostawayUrl(baseUrl: string, path: string, query?: HostawayQuery) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${baseUrl}${normalizedPath}`);
  const params = buildHostawaySearchParams(query);

  params.forEach((value, key) => {
    url.searchParams.append(key, value);
  });

  return url;
}
