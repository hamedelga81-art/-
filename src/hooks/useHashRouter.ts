import { useCallback, useEffect, useState } from 'react';

export type AppRoute =
  | { view: 'home' }
  | { view: 'product'; slug: string }
  | { view: 'checkout' }
  | { view: 'customer-login' }
  | { view: 'account' }
  | { view: 'admin-login' }
  | { view: 'admin' }
  | { view: 'presentation' };

function isAdminLoginPath(pathname: string): boolean {
  return pathname === '/admin/login' || pathname.endsWith('/admin/login');
}

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.endsWith('/admin');
}

function parseLocationRoute(): AppRoute {
  const hashRaw = window.location.hash.replace(/^#\/?/, '').trim();
  const hashCleaned = hashRaw.split('?')[0].replace(/\/+$/, '').toLowerCase();

  if (hashCleaned) {
    if (hashCleaned === 'checkout') return { view: 'checkout' };
    if (hashCleaned === 'login') return { view: 'customer-login' };
    if (hashCleaned === 'account') return { view: 'account' };
    if (hashCleaned === 'admin/login') return { view: 'admin-login' };
    if (hashCleaned === 'admin') return { view: 'admin' };
    if (hashCleaned === 'presentation') return { view: 'presentation' };
    if (hashRaw.toLowerCase().startsWith('product/')) {
      const slug = decodeURIComponent(hashRaw.slice('product/'.length)).split('?')[0];
      if (slug) {
        return { view: 'product', slug };
      }
    }
    return { view: 'home' };
  }

  // Support direct address-bar access to /admin, /admin/, /Admin, /admin/login, and subpaths ending in /admin
  let rawPathname = window.location.pathname;
  try {
    rawPathname = decodeURIComponent(rawPathname);
  } catch {
    // Keep raw pathname if malformed encoding
  }
  const pathname = rawPathname.replace(/\/+/g, '/').replace(/\/+$/, '').toLowerCase();
  if (isAdminLoginPath(pathname)) return { view: 'admin-login' };
  if (isAdminPath(pathname)) return { view: 'admin' };

  return { view: 'home' };
}

export function useHashRouter() {
  const [route, setRoute] = useState<AppRoute>(() => parseLocationRoute());

  useEffect(() => {
    const handleLocationChange = () => {
      setRoute(parseLocationRoute());
    };
    window.addEventListener('hashchange', handleLocationChange);
    window.addEventListener('popstate', handleLocationChange);
    return () => {
      window.removeEventListener('hashchange', handleLocationChange);
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, []);

  const navigateTo = useCallback((hashPath: string, scrollTargetId?: string) => {
    const normalized = hashPath.startsWith('#') ? hashPath : `#${hashPath}`;
    const currentPathname = window.location.pathname.replace(/\/+$/, '');
    const lowerPathname = currentPathname.toLowerCase();

    // Clear /admin pathname when navigating away to customer routes so refresh behaves cleanly
    if (
      (isAdminPath(lowerPathname) || isAdminLoginPath(lowerPathname)) &&
      normalized !== '#/admin' &&
      normalized !== '#/admin/login'
    ) {
      const basePath = currentPathname.replace(/\/admin(\/login)?$/i, '') || '/';
      window.history.replaceState(null, '', `${basePath}${normalized}`);
      setRoute(parseLocationRoute());
    } else if (window.location.hash !== normalized) {
      window.location.hash = normalized;
      setRoute(parseLocationRoute());
    } else {
      setRoute(parseLocationRoute());
    }

    if (scrollTargetId) {
      window.setTimeout(() => {
        const el = document.getElementById(scrollTargetId);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const navigateHome = useCallback(
    (scrollTargetId?: string) => navigateTo('#/', scrollTargetId),
    [navigateTo],
  );

  const navigateProduct = useCallback(
    (slug: string) => navigateTo(`#/product/${encodeURIComponent(slug)}`),
    [navigateTo],
  );

  return {
    route,
    navigateTo,
    navigateHome,
    navigateProduct,
  };
}
