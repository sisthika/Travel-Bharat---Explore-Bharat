export type PageName = 'home' | 'explore' | 'categories' | 'stories' | 'dossier' | 'about';

export interface RouteState {
  page: PageName;
  region?: string;
  zone?: string;
  theme?: string;
  q?: string;
  cat?: string;
}

const PATH_TO_PAGE: Record<string, PageName> = {
  '/': 'home',
  '/explore': 'explore',
  '/categories': 'categories',
  '/stories': 'stories',
  '/dossier': 'dossier',
  '/about': 'about',
};

const PAGE_TO_PATH: Record<PageName, string> = {
  home: '/',
  explore: '/explore',
  categories: '/categories',
  stories: '/stories',
  dossier: '/dossier',
  about: '/about',
};

export function parseRoute(location: Location): RouteState {
  const cleanPath = location.pathname.replace(/\/+$/, '') || '/';
  const page = PATH_TO_PAGE[cleanPath] ?? 'home';
  const params = new URLSearchParams(location.search);

  return {
    page,
    region: params.get('region') || undefined,
    zone: params.get('zone') || undefined,
    theme: params.get('theme') || undefined,
    q: params.get('q') || undefined,
    cat: params.get('cat') || undefined,
  };
}

export function buildHref(route: RouteState): string {
  const path = PAGE_TO_PATH[route.page];
  const params = new URLSearchParams();
  if (route.region) params.set('region', route.region);
  if (route.zone && route.zone !== 'all') params.set('zone', route.zone);
  if (route.theme && route.theme !== 'all') params.set('theme', route.theme);
  if (route.q) params.set('q', route.q);
  if (route.cat && route.cat !== 'all') params.set('cat', route.cat);
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}
