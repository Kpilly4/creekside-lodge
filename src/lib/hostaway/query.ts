/**
 * Hostaway: Query Helpers.
 *
 * The Hostaway API uses specific query conventions, including:
 *  - `0`/`1` booleans and
 *  - `attachObjects[]` params.
 */

export type HostawayQueryParam =
  | string
  | number
  | boolean
  | null
  | undefined
  | Array<string | number | boolean>;

export type HostawayQuery = Record<string, HostawayQueryParam>;

export function createHostawayQuery(query: HostawayQuery = {}) {
  return { ...query };
}

export function addHostawayResources(query: HostawayQuery) {
  return {
    ...query,
    includeResources: 1,
  };
}

export function addHostawayObjects(
  query: HostawayQuery,
  objects: readonly string[],
) {
  if (objects.length === 0) return query;

  return {
    ...query,
    "attachObjects[]": [...objects],
  };
}

export function buildHostawaySearchParams(query: HostawayQuery = {}) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;

    if (Array.isArray(value)) {
      for (const item of value) {
        params.append(key, String(item));
      }
      continue;
    }

    params.set(key, String(value));
  }

  return params;
}
