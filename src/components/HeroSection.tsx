import { ArrowLeft, Search } from 'lucide-react';
import { HERO_MEDIA } from '../constants/storefront';
import type { StoreSettings } from '../types/store';
import { ProductImage } from './ProductImage';

interface HeroSectionProps {
  storeSettings: StoreSettings;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: (value: string) => boolean;
  onExploreCatalog: () => void;
}

export function HeroSection({
  storeSettings,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onExploreCatalog,
}: HeroSectionProps) {
  return (
    <section className="bg-[var(--color-canvas)]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <h1 className="text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.2] text-[var(--color-ink)] text-balance">
              {storeSettings.taglineAr || 'أجهزة يومية بتصميم بسيط وأداء يعتمد عليه'}
            </h1>

            <p className="text-[15px] leading-[1.7] text-[var(--color-ink-muted)] max-w-[40ch]">
              هواتف وسماعات وساعات ذكية منتقاة بعناية، بتجربة تصفح هادئة وطلب مباشر.
            </p>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (onSearchSubmit(searchQuery)) return;
                onExploreCatalog();
              }}
              className="flex flex-col sm:flex-row items-stretch gap-2.5 pt-1"
            >
              <div className="relative flex items-center flex-1">
                <label htmlFor="hero-search" className="sr-only">
                  ابحث في منتجات المتجر
                </label>
                <Search
                  className="w-4 h-4 text-[var(--color-ink-muted)] absolute right-3.5 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="hero-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => onSearchChange(event.target.value)}
                  placeholder="ابحث عن منتج..."
                  className="w-full h-11 pr-10 pl-4 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] transition-colors focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-[#0F1115] dark:bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[#1D4ED8] dark:hover:bg-[#2563EB] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
              >
                <span>تصفح</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className="lg:col-span-7">
            <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-[var(--color-studio)]">
              <ProductImage
                src={HERO_MEDIA.imageUrl}
                alt={HERO_MEDIA.altAr}
                fallbackLabel={storeSettings.storeName}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
