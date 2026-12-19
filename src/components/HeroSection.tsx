import { ArrowLeft, Search } from 'lucide-react';
import { HERO_MEDIA } from '../constants/storefront';
import type { StoreSettings } from '../types/store';
import { ProductImage } from './ProductImage';

interface HeroSectionProps {
  storeSettings: StoreSettings;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onExploreCatalog: () => void;
  onOpenFeaturedBundle: () => void;
}

export function HeroSection({
  storeSettings,
  searchQuery,
  onSearchChange,
  onExploreCatalog,
  onOpenFeaturedBundle,
}: HeroSectionProps) {
  return (
    <section className="bg-[var(--color-surface)] border-b border-[var(--color-border-subtle)]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-xs sm:text-[13px] font-medium text-[var(--color-ink-muted)]">
                <span>الإلكترونيات</span>
                <span className="mx-2 text-[var(--color-border-subtle)]" aria-hidden="true">·</span>
                <span>الصوتيات</span>
                <span className="mx-2 text-[var(--color-border-subtle)]" aria-hidden="true">·</span>
                <span>الأجهزة القابلة للارتداء</span>
              </p>

              <h1 className="text-[clamp(2rem,3.6vw,3.15rem)] font-bold leading-[1.2] text-[var(--color-ink)] text-balance">
                {storeSettings.taglineAr || 'أجهزة يومية بتصميم دقيق وأداء يعتمد عليه'}
              </h1>

              <p className="text-[15px] sm:text-base leading-[1.7] text-[var(--color-ink-muted)] max-w-[44ch]">
                تشكيلة منتقاة من الهواتف الرائدة، السماعات العازلة للضوضاء، الساعات الذكية،
                وإكسسوارات المكتب العصرية في مكان واحد.
              </p>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  onExploreCatalog();
                }}
                className="pt-1"
              >
                <label htmlFor="hero-search" className="sr-only">
                  ابحث في منتجات المتجر
                </label>
                <div className="relative flex items-center">
                  <Search
                    className="w-4 h-4 text-[var(--color-ink-muted)] absolute right-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="hero-search"
                    type="search"
                    value={searchQuery}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="ابحث عن هاتف، سماعة، ساعة أو إكسسوار..."
                    className="w-full h-11 pr-10 pl-4 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] transition-colors focus:outline-none focus:border-[var(--color-accent)] focus:bg-[var(--color-surface)]"
                  />
                </div>
              </form>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)]"
              >
                <span>تصفح المنتجات</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenFeaturedBundle}
                className="inline-flex items-center justify-center px-3 py-2 min-h-[44px] text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-accent)] underline underline-offset-4 decoration-[var(--color-border-subtle)] hover:decoration-[var(--color-accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                عرض المجموعة الكاملة
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[360px] rounded-xl overflow-hidden bg-[var(--color-studio)]">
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
