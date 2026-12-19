import { Search, X } from 'lucide-react';
import type { Category, CategorySlug, SortOption } from '../types/store';

interface CatalogToolbarProps {
  categories: Category[];
  activeCategory: CategorySlug;
  searchQuery: string;
  sortBy: SortOption;
  resultCount: number;
  onCategoryChange: (category: CategorySlug) => void;
  onSearchChange: (value: string) => void;
  onSortChange: (sort: SortOption) => void;
}

export function CatalogToolbar({
  categories,
  activeCategory,
  searchQuery,
  sortBy,
  resultCount,
  onCategoryChange,
  onSearchChange,
  onSortChange,
}: CatalogToolbarProps) {
  const resultLabel =
    resultCount === 0
      ? 'لا توجد نتائج'
      : resultCount === 1
        ? 'منتج واحد'
        : resultCount === 2
          ? 'منتجان'
          : `${resultCount} منتجات`;

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-[28px] font-bold text-[var(--color-ink)] leading-tight">
            المنتجات
          </h2>
          <p className="mt-1 text-xs sm:text-[13px] text-[var(--color-ink-muted)] tabular-nums">
            <span>{resultLabel}</span>
            <span className="mx-2 text-[var(--color-border-subtle)]" aria-hidden="true">·</span>
            <span>متاحة للطلب والتوصيل</span>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex items-center flex-1 sm:w-64 lg:w-72">
            <label htmlFor="catalog-search" className="sr-only">
              بحث في قائمة المنتجات
            </label>
            <Search
              className="w-4 h-4 text-[var(--color-ink-muted)] absolute right-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="بحث بالاسم أو الفئة..."
              className="w-full h-10 pr-9 pl-9 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="مسح نص البحث"
                className="absolute left-2 p-1 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="shrink-0">
            <label htmlFor="catalog-sort" className="sr-only">
              ترتيب المنتجات
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(event) => onSortChange(event.target.value as SortOption)}
              className="w-full sm:w-auto h-10 px-3 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] cursor-pointer"
            >
              <option value="featured">الترتيب: المميزة أولاً</option>
              <option value="price_asc">السعر: من الأقل للأعلى</option>
              <option value="price_desc">السعر: من الأعلى للأقل</option>
            </select>
          </div>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="تصفية حسب التصنيف"
        className="flex items-center gap-1 p-1 bg-[var(--color-surface-muted)] rounded-lg overflow-x-auto"
      >
        {categories.map((category) => {
          const isActive = activeCategory === category.slug;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onCategoryChange(category.slug)}
              className={`px-4 py-2 min-h-[38px] rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] ${
                isActive
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {category.nameAr}
            </button>
          );
        })}
      </div>
    </div>
  );
}
