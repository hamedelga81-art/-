import { useCallback, useEffect, useState } from 'react';

export type AppRoute =
  | { view: 'home' }
  | { view: 'product'; slug: string }
  | { view: 'checkout' }
  | { view: 'customer-login' }
  | { view: 'account' }
  | { view: 'admin-login' }
  | { view: 'admin' };

function parseHashRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (cleaned === 'checkout') return { view: 'checkout' };
  if (cleaned === 'login') return { view: 'customer-login' };
  if (cleaned === 'account') return { view: 'account' };
  if (cleaned === 'admin/login') return { view: 'admin-login' };
  if (cleaned === 'admin') return { view: 'admin' };
  if (cleaned.startsWith('product/')) {
    const slug = decodeURIComponent(cleaned.slice('product/'.length)).split('?')[0];
    if (slug) {
      return { view: 'product', slug };
    }
  }
  return { view: 'home' };
}

export function useHashRouter() {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = useCallback((hashPath: string, scrollTargetId?: string) => {
    const normalized = hashPath.startsWith('#') ? hashPath : `#${hashPath}`;
    if (window.location.hash !== normalized) {
      window.location.hash = normalized;
    } else {
      setRoute(parseHashRoute(normalized));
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
