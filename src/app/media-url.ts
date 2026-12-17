const EXTERNAL_ORIGIN = /^https?:\/\/[^/]+/i;

export function buildAvatarUrl(route: string | null | undefined): string | null {
  if (!route || route === 'string') {
    return null;
  }

  const path = route.replace(EXTERNAL_ORIGIN, '');

  return path.startsWith('/') ? path : `/${path}`;
}
