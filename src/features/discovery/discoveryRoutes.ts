export const DISCOVERY_ROUTES = {
  discovery: '/discovery',
  discoverySearch: '/discovery/search',
  discoveryCollection: '/discovery/collection',
  discoveryDetail: '/discovery/:slug',
} as const;

export function buildDiscoveryDetailPath(slug: string): string {
  return `/discovery/${encodeURIComponent(slug)}`;
}
