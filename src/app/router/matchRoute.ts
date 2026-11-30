/**
 * Matches a URL path such as "/track/abc" against route patterns such as "/track/:trackId".
 * A segment starting with ":" is a parameter; every other segment must match exactly.
 */

export type RouteParams = Record<string, string>;

export interface RouteMatch<Route> {
  route: Route;
  params: RouteParams;
}

export function matchRoute<Route extends { pattern: string }>(
  routes: readonly Route[],
  path: string,
): RouteMatch<Route> | undefined {
  const pathSegments = splitIntoSegments(path);

  for (const route of routes) {
    const params = matchSegments(splitIntoSegments(route.pattern), pathSegments);
    if (params) return { route, params };
  }
  return undefined;
}

function matchSegments(patternSegments: string[], pathSegments: string[]): RouteParams | null {
  if (patternSegments.length !== pathSegments.length) return null;

  const params: RouteParams = {};
  for (const [index, patternSegment] of patternSegments.entries()) {
    const pathSegment = pathSegments[index] ?? '';
    if (patternSegment.startsWith(':')) {
      params[patternSegment.slice(1)] = decodeURIComponent(pathSegment);
    } else if (patternSegment !== pathSegment) {
      return null;
    }
  }
  return params;
}

function splitIntoSegments(path: string): string[] {
  return path.split('/').filter((segment) => segment !== '');
}
