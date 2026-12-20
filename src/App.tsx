import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SettingsDrawer } from './components/SettingsDrawer';
import { useCart } from './hooks/useCart';
import { useHashRouter } from './hooks/useHashRouter';
import { useTheme } from './hooks/useTheme';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CustomerLoginPage } from './pages/CustomerLoginPage';
import { HomePage } from './pages/HomePage';
import { PresentationPage } from './pages/PresentationPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { api } from './services/api';
import {
  filterAndSortProducts,
  getCategories,
  getRelatedFromList,
} from './services/catalogService';
import type {
  AuthUser,
  CategorySlug,
  Product,
  ProductVariant,
  SortOption,
  StoreSettings,
} from './types/store';

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'KENAN STORE',
  logoUrl: '',
  taglineAr: 'أجهزة يومية بتصميم بسيط وأداء يعتمد عليه',
  contactEmail: 'support@kenanstore.com',
  phone: '+966 50 000 0000',
  addressAr: 'الرياض، المملكة العربية السعودية',
  freeShippingThreshold: 500,
  standardShippingFee: 25,
  socialLinks: {
    instagram: '',
    x: '',
    whatsapp: '',
    snapchat: '',
  },
};

function isAdminCommand(raw: string, allowBareWord = false): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  const normalized = lower.replace(/\\/g, '/').replace(/\/+$/, '');

  if (
    normalized === '/admin' ||
    normalized === '/admin/login' ||
    normalized === '/admin/dashboard' ||
    normalized === 'admin/login' ||
    normalized === '#/admin' ||
    normalized === '#/admin/login' ||
    normalized === '#admin' ||
    lower === 'admin/'
  ) {
    return true;
  }

  if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
    try {
      const parsed = new URL(normalized);
      const path = parsed.pathname.replace(/\/+/g, '/').replace(/\/+$/, '').toLowerCase();
      const hash = parsed.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/+$/, '').toLowerCase();
      if (
        path === '/admin' ||
        path.endsWith('/admin') ||
        path === '/admin/login' ||
        path.endsWith('/admin/login') ||
        hash === 'admin' ||
        hash === 'admin/login'
      ) {
        return true;
      }
    } catch {
      return false;
    }
  }

  if (
    allowBareWord &&
    (normalized === 'admin' ||
      normalized === 'ادمن' ||
      normalized === 'الادمن' ||
      normalized === 'الأدمن')
  ) {
    return true;
  }

  return false;
}

export default function App() {
  const { route, navigateTo, navigateHome, navigateProduct } = useHashRouter();
  const { themeMode, resolvedDark, setThemeMode, toggleLightDark } = useTheme();

  // Session token is kept strictly in React memory (never persisted in localStorage/sessionStorage).
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const cart = useCart(
    storeSettings.freeShippingThreshold,
    storeSettings.standardShippingFee,
  );

  const [activeCategory, setActiveCategory] = useState<CategorySlug>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastShowCartAction, setToastShowCartAction] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const isAuthenticated = Boolean(currentUser && authToken);
  const categories = useMemo(() => getCategories(), []);

  const loadStorefront = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const [settingsRes, productsRes] = await Promise.all([
        api.getSettings(),
        api.getProducts(),
      ]);
      setStoreSettings(settingsRes.settings);
      setProducts(productsRes.products);
    } catch {
      // Keep current state cleanly if server is momentarily unavailable.
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    void loadStorefront();
  }, [loadStorefront]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active || !data.session) return;
      try {
        const res = await api.getMe(data.session.access_token);
        if (!active) return;
        setAuthToken(data.session.access_token);
        setCurrentUser(res.user);
      } catch {
        // Ignore stale or missing profile cleanly.
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync logged-in customer cart selections to the server so Admin sees them live.
  useEffect(() => {
    if (!authToken || !currentUser || currentUser.role !== 'customer') return;
    const timer = window.setTimeout(() => {
      void api
        .syncCart(
          authToken,
          cart.items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        )
        .catch(() => {
          // Non-fatal sync failure; local cart state remains usable.
        });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [authToken, currentUser, cart.items]);

  // Ensure guests never retain stale local cart items from a previous session.
  useEffect(() => {
    if (!isAuthenticated && cart.items.length > 0) {
      cart.clearCart();
    }
  }, [isAuthenticated, cart]);

  useEffect(() => {
    document.title = `${storeSettings.storeName} — متجر الإلكترونيات والإكسسوارات`;
  }, [storeSettings.storeName]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        category: activeCategory,
        search: searchQuery,
        sort: sortBy,
      }),
    [products, activeCategory, searchQuery, sortBy],
  );

  const currentProduct = useMemo(
    () =>
      route.view === 'product'
        ? products.find((item) => item.slug === route.slug)
        : undefined,
    [products, route],
  );

  const relatedProducts = useMemo(
    () => (currentProduct ? getRelatedFromList(products, currentProduct, 3) : []),
    [products, currentProduct],
  );

  const showToast = useCallback((message: string, showCartAction = false) => {
    setToastMessage(message);
    setToastShowCartAction(showCartAction);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      setToastShowCartAction(false);
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  const handleSelectCategory = useCallback(
    (category: CategorySlug) => {
      setActiveCategory(category);
      if (route.view !== 'home') {
        navigateHome('catalog');
      } else {
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [navigateHome, route.view],
  );

  const handleGoHome = useCallback(() => {
    setActiveCategory('all');
    navigateHome();
  }, [navigateHome]);

  const handleResetFilters = useCallback(() => {
    setActiveCategory('all');
    setSearchQuery('');
    setSortBy('featured');
  }, []);

  const handleSearchChange = useCallback(
    (value: string) => {
      if (isAdminCommand(value, false)) {
        setSearchQuery('');
        navigateTo('#/admin');
        return;
      }
      setSearchQuery(value);
    },
    [navigateTo],
  );

  const handleSearchSubmit = useCallback(
    (value: string): boolean => {
      if (isAdminCommand(value, true)) {
        setSearchQuery('');
        navigateTo('#/admin');
        return true;
      }
      return false;
    },
    [navigateTo],
  );

  const handleAddProduct = useCallback(
    (product: Product, variant?: ProductVariant, quantity = 1): boolean => {
      if (!currentUser || !authToken) {
        showToast('يرجى تسجيل الدخول أولاً لإضافة المنتجات إلى السلة');
        navigateTo('#/login');
        return false;
      }
      cart.addItem(product, variant, quantity);
      showToast(`تمت إضافة "${product.nameAr}" إلى السلة`, true);
      return true;
    },
    [authToken, cart, currentUser, navigateTo, showToast],
  );

  const handleClearCart = useCallback(() => {
    cart.clearCart();
    if (authToken && currentUser?.role === 'customer') {
      void api.clearServerCart(authToken).catch(() => {
        // Ignore transient cleanup error.
      });
    }
  }, [authToken, cart, currentUser?.role]);

  const handleCustomerAuthenticated = useCallback(
    (token: string, user: AuthUser) => {
      setAuthToken(token);
      setCurrentUser(user);
      navigateHome();
      showToast(`مرحباً بك، ${user.fullName}`);
    },
    [navigateHome, showToast],
  );

  const handleAdminAuthenticated = useCallback(
    (token: string, user: AuthUser) => {
      setAuthToken(token);
      setCurrentUser(user);
      navigateTo('#/admin');
      showToast('تم تسجيل الدخول إلى لوحة الإدارة');
    },
    [navigateTo, showToast],
  );

  const handleLogout = useCallback(() => {
    void api.signOut();
    cart.clearCart();
    setAuthToken(null);
    setCurrentUser(null);
    navigateHome();
    showToast('تم تسجيل الخروج بنجاح');
  }, [cart, navigateHome, showToast]);

  const isAuthorizedAdmin = Boolean(authToken && currentUser && currentUser.role === 'admin');

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <Header
        storeSettings={storeSettings}
        activeCategory={activeCategory}
        isHomeView={route.view === 'home'}
        cartItemCount={isAuthenticated ? cart.summary.itemCount : 0}
        currentUser={currentUser}
        resolvedDark={resolvedDark}
        onSelectCategory={handleSelectCategory}
        onGoHome={handleGoHome}
        onOpenCart={cart.openCart}
        onOpenSettings={() => setSettingsOpen(true)}
        onToggleTheme={toggleLightDark}
        onOpenCustomerLogin={() => navigateTo('#/login')}
        onOpenAccount={() => navigateTo('#/account')}
        onOpenAdmin={() => navigateTo('#/admin')}
      />

      <main className="flex-1">
        {route.view === 'home' ? (
          <HomePage
            storeSettings={storeSettings}
            categories={categories}
            products={filteredProducts}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            sortBy={sortBy}
            isLoadingProducts={loadingProducts}
            getProductQuantityInCart={(productId) =>
              isAuthenticated ? cart.getItemQuantity(productId) : 0
            }
            onCategoryChange={setActiveCategory}
            onSearchChange={handleSearchChange}
            onSearchSubmit={handleSearchSubmit}
            onSortChange={setSortBy}
            onOpenProduct={navigateProduct}
            onAddToCart={(product) => handleAddProduct(product)}
            onResetFilters={handleResetFilters}
          />
        ) : null}

        {route.view === 'product' ? (
          <ProductDetailsPage
            product={currentProduct}
            relatedProducts={relatedProducts}
            getProductQuantityInCart={(productId, variantId) =>
              isAuthenticated ? cart.getItemQuantity(productId, variantId) : 0
            }
            onAddToCart={(product, variant, quantity) =>
              handleAddProduct(product, variant, quantity)
            }
            onOpenCart={cart.openCart}
            onOpenProduct={navigateProduct}
            onGoHome={handleGoHome}
            onSelectCategory={handleSelectCategory}
          />
        ) : null}

        {route.view === 'checkout' ? (
          <CheckoutPage
            items={cart.items}
            summary={cart.summary}
            authToken={authToken}
            currentUser={currentUser}
            onOrderCreated={() => {
              cart.clearCart();
              showToast('تم إرسال طلبك بنجاح');
            }}
            onGoHome={handleGoHome}
            onOpenAccount={() => navigateTo('#/account')}
            onOpenLogin={() => navigateTo('#/login')}
          />
        ) : null}

        {route.view === 'customer-login' ? (
          <CustomerLoginPage
            storeSettings={storeSettings}
            onAuthenticated={handleCustomerAuthenticated}
            onGoHome={handleGoHome}
          />
        ) : null}

        {route.view === 'account' ? (
          <AccountPage
            authToken={authToken}
            currentUser={currentUser}
            onUserUpdated={setCurrentUser}
            onLogout={handleLogout}
            onGoLogin={() => navigateTo('#/login')}
            onGoHome={handleGoHome}
          />
        ) : null}

        {route.view === 'admin-login' || (route.view === 'admin' && !isAuthorizedAdmin) ? (
          <AdminLoginPage
            storeSettings={storeSettings}
            onAuthenticated={handleAdminAuthenticated}
            onGoHome={handleGoHome}
          />
        ) : null}

        {route.view === 'admin' && isAuthorizedAdmin ? (
          <AdminDashboardPage
            authToken={authToken}
            currentUser={currentUser}
            storeSettings={storeSettings}
            onSettingsUpdated={setStoreSettings}
            onCatalogChanged={() => void loadStorefront()}
            onLogout={handleLogout}
            onGoAdminLogin={() => navigateTo('#/admin/login')}
            onGoHome={handleGoHome}
          />
        ) : null}

        {route.view === 'presentation' ? (
          <PresentationPage
            onGoHome={handleGoHome}
            onNotify={showToast}
          />
        ) : null}
      </main>

      <Footer
        storeSettings={storeSettings}
        categories={categories}
        onSelectCategory={handleSelectCategory}
        onGoHome={handleGoHome}
        onOpenCustomerLogin={() => navigateTo('#/login')}
      />

      <CartDrawer
        isOpen={cart.isOpen}
        isAuthenticated={isAuthenticated}
        items={cart.items}
        summary={cart.summary}
        onClose={cart.closeCart}
        onOpenLogin={() => navigateTo('#/login')}
        onUpdateQuantity={cart.updateQuantity}
        onRemoveItem={cart.removeItem}
        onClearCart={handleClearCart}
        onOpenProduct={navigateProduct}
        onProceedToCheckout={() => navigateTo('#/checkout')}
      />

      <SettingsDrawer
        isOpen={settingsOpen}
        themeMode={themeMode}
        onThemeModeChange={setThemeMode}
        authToken={authToken}
        currentUser={currentUser}
        storeSettings={storeSettings}
        onClose={() => setSettingsOpen(false)}
        onUserUpdated={setCurrentUser}
        onLogout={handleLogout}
        onOpenCustomerLogin={() => navigateTo('#/login')}
        onOpenAccount={() => navigateTo('#/account')}
        onOpenAdmin={() => navigateTo('#/admin')}
      />

      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-4 sm:right-5 z-50 max-w-[calc(100vw-2rem)] sm:max-w-sm bg-[#0F1115] dark:bg-[#1E2533] border border-white/10 text-white text-sm px-4 py-3 rounded-lg shadow-lg flex items-center gap-4 ${
            route.view === 'product' ? 'bottom-20 md:bottom-5' : 'bottom-5'
          }`}
        >
          <span className="truncate">{toastMessage}</span>
          {toastShowCartAction && (route.view === 'home' || route.view === 'product') ? (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setToastShowCartAction(false);
                cart.openCart();
              }}
              className="text-xs font-semibold text-[#93C5FD] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              عرض السلة
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
