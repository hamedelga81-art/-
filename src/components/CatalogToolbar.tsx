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
  onSearchSubmit: (value: string) => boolean;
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
  onSearchSubmit,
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
    <div className="flex flex-col gap-6 pb-5 border-b border-[var(--color-border-subtle)]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="تصفية حسب التصنيف"
          className="flex items-center gap-5 sm:gap-7 overflow-x-auto pb-0.5"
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
                className={`relative pb-2 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] rounded-sm ${
                  isActive
                    ? 'text-[var(--color-ink)] font-semibold'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] font-medium'
                }`}
              >
                {category.nameAr}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[2px] bg-[var(--color-ink)] transition-opacity ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <div className="relative flex items-center flex-1 sm:w-52">
            <label htmlFor="catalog-search" className="sr-only">
              بحث في قائمة المنتجات
            </label>
            <Search
              className="w-4 h-4 text-[var(--color-ink-subtle)] absolute right-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  onSearchSubmit(searchQuery);
                }
              }}
              placeholder="بحث..."
              className="w-full h-9 pr-9 pl-8 rounded-full bg-[var(--color-surface)] border border-[var(--color-border-subtle)] text-xs sm:text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="مسح نص البحث"
                className="absolute left-2.5 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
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
              className="h-9 px-3 rounded-full bg-[var(--color-surface)] border border-[var(--color-border-subtle)] text-xs sm:text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] cursor-pointer"
            >
              <option value="featured">المميزة</option>
              <option value="price_asc">الأقل سعراً</option>
              <option value="price_desc">الأعلى سعراً</option>
            </select>
          </div>

          <span className="hidden lg:inline text-xs text-[var(--color-ink-subtle)] tabular-nums whitespace-nowrap shrink-0">
            {resultLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
