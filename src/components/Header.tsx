import { useState } from 'react';
import { Menu, Moon, Settings, ShoppingBag, Sun, User, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { AuthUser, CategorySlug, StoreSettings } from '../types/store';

interface HeaderProps {
  storeSettings: StoreSettings;
  activeCategory: CategorySlug;
  isHomeView: boolean;
  cartItemCount: number;
  currentUser: AuthUser | null;
  resolvedDark: boolean;
  onSelectCategory: (category: CategorySlug) => void;
  onGoHome: () => void;
  onOpenCart: () => void;
  onOpenSettings: () => void;
  onToggleTheme: () => void;
  onOpenCustomerLogin: () => void;
  onOpenAccount: () => void;
  onOpenAdmin: () => void;
}

const NAV_ITEMS: Array<{ label: string; category: CategorySlug }> = [
  { label: 'الرئيسية', category: 'all' },
  { label: 'الهواتف', category: 'phones' },
  { label: 'السماعات', category: 'audio' },
  { label: 'الساعات', category: 'smartwatches' },
  { label: 'الإكسسوارات', category: 'accessories' },
];

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ع';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`.toUpperCase();
}

export function Header({
  storeSettings,
  activeCategory,
  isHomeView,
  cartItemCount,
  currentUser,
  resolvedDark,
  onSelectCategory,
  onGoHome,
  onOpenCart,
  onOpenSettings,
  onToggleTheme,
  onOpenCustomerLogin,
  onOpenAccount,
  onOpenAdmin,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (category: CategorySlug) => {
    setMobileMenuOpen(false);
    if (category === 'all' && isHomeView && activeCategory === 'all') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    onSelectCategory(category);
  };

  const handleAccountClick = () => {
    if (!currentUser) {
      onOpenCustomerLogin();
    } else if (currentUser.role === 'admin') {
      onOpenAdmin();
    } else {
      onOpenAccount();
    }
  };

  const userInitials = currentUser ? getInitials(currentUser.fullName) : '';
  const userFirstName = currentUser ? currentUser.fullName.trim().split(/\s+/)[0] : '';

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--color-surface)]/95 backdrop-blur-sm border-b border-[var(--color-border-subtle)]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark / Logo */}
        <a
          href="#/"
          dir="ltr"
          onClick={(event) => {
            event.preventDefault();
            setMobileMenuOpen(false);
            onGoHome();
          }}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-[0.04em] text-[var(--color-ink)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] rounded-sm"
        >
          <BrandLogo
            logoUrl={storeSettings.logoUrl}
            storeName={storeSettings.storeName}
            sizeClass="w-8 h-8 rounded-lg"
          />
          <span>{storeSettings.storeName}</span>
        </a>

        {/* Zone 2: Clean single-line category navigation */}
        <nav
          aria-label="التصنيفات الرئيسية"
          className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = isHomeView && activeCategory === item.category;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => handleNavClick(item.category)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] rounded-sm ${
                  isActive
                    ? 'text-[var(--color-ink)] font-semibold'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[var(--color-ink)] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Minimal controls + Account badge / Login + Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={resolvedDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            title={resolvedDark ? 'الوضع الفاتح' : 'الوضع الداكن'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
          >
            {resolvedDark ? (
              <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="إعدادات الموقع"
            title="إعدادات الموقع"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
          >
            <Settings className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          {currentUser ? (
            <button
              type="button"
              onClick={handleAccountClick}
              aria-label={
                currentUser.role === 'admin'
                  ? `لوحة الإدارة (${currentUser.fullName})`
                  : `حسابي (${currentUser.fullName})`
              }
              title={
                currentUser.role === 'admin'
                  ? `لوحة الإدارة — ${currentUser.fullName}`
                  : `حسابي — ${currentUser.fullName}`
              }
              className="hidden sm:inline-flex items-center gap-2 pl-3 pr-1.5 h-9 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] hover:border-[var(--color-ink-subtle)] text-sm font-medium text-[var(--color-ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
            >
              <span
                aria-hidden="true"
                className="w-6 h-6 rounded-full bg-[#1D4ED8] text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0"
              >
                {userInitials}
              </span>
              <span className="max-w-[96px] truncate">
                {currentUser.role === 'admin' ? 'الإدارة' : userFirstName}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenCustomerLogin}
              aria-label="دخول العملاء"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-lg text-sm font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
            >
              <User className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>دخول</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`فتح سلة المشتريات، عدد المنتجات ${cartItemCount}`}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] rounded-lg bg-[#0F1115] dark:bg-[var(--color-accent)] text-white text-sm font-medium hover:bg-[#1D4ED8] dark:hover:bg-[#2563EB] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden xs:inline">السلة</span>
            <span className="tabular-nums text-white/90">({cartItemCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen ? (
        <nav
          aria-label="قائمة الجوال"
          className="md:hidden border-t border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-4 py-3 space-y-2"
        >
          <div className="flex flex-col divide-y divide-[var(--color-border-subtle)]">
            {NAV_ITEMS.map((item) => {
              const isActive = isHomeView && activeCategory === item.category;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => handleNavClick(item.category)}
                  className={`w-full text-right py-3 px-2 text-sm min-h-[44px] flex items-center justify-between transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[var(--color-accent)] font-semibold'
                      : 'text-[var(--color-ink)] hover:text-[var(--color-accent)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive ? (
                    <span className="text-xs text-[var(--color-accent)]">محدد</span>
                  ) : null}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleAccountClick();
              }}
              className="w-full text-right py-3 px-2 text-sm min-h-[44px] flex items-center justify-between text-[var(--color-ink)] hover:text-[var(--color-accent)] cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                {currentUser ? (
                  <span
                    aria-hidden="true"
                    className="w-7 h-7 rounded-full bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center justify-center shrink-0"
                  >
                    {userInitials}
                  </span>
                ) : (
                  <User className="w-4 h-4 text-[var(--color-ink-muted)]" aria-hidden="true" />
                )}
                <span>
                  {!currentUser
                    ? 'دخول العملاء / حساب جديد'
                    : currentUser.role === 'admin'
                      ? `لوحة الإدارة (${userFirstName})`
                      : `حسابي — ${currentUser.fullName}`}
                </span>
              </span>
            </button>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
