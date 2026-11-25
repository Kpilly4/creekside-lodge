import "server-only";

/* ---------- Hostaway Config: Server-only ---------- */

export type HostawayConfig = {
  accountId: string;
  apiKey: string;
  baseUrl: string;
  listingLimit: number;
  accessToken?: string;
};

const DEFAULT_BASE_URL = "https://api.hostaway.com/v1";
const DEFAULT_LISTING_LIMIT = 50;

export function getHostawayConfig(): HostawayConfig {
  const accountId = process.env.HOSTAWAY_ACCOUNT_ID?.trim();
  const apiKey = process.env.HOSTAWAY_API_KEY?.trim();

  if (!accountId || !apiKey) {
    throw new Error(
      "Missing Hostaway credentials. Set HOSTAWAY_ACCOUNT_ID and HOSTAWAY_API_KEY in .env",
    );
  }

  return {
    accountId,
    apiKey,
    baseUrl: trimTrailingSlash(
      process.env.HOSTAWAY_BASE_URL?.trim() || DEFAULT_BASE_URL,
    ),
    listingLimit: parsePositiveInt(
      process.env.HOSTAWAY_LISTING_LIMIT,
      DEFAULT_LISTING_LIMIT,
    ),
    accessToken: process.env.HOSTAWAY_ACCESS_TOKEN?.trim() || undefined,
  };
}

/* ---------- Helpers ---------- */

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

function parsePositiveInt(value: string | undefined, fallback: number) {
  if (!value) return fallback;

  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}
