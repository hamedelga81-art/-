import type { Category, CategorySlug, Product, SortOption, StoreSettings } from '../types/store';
import { CatalogToolbar } from '../components/CatalogToolbar';
import { HeroSection } from '../components/HeroSection';
import { ProductGrid } from '../components/ProductGrid';
import { StoreHighlights } from '../components/StoreHighlights';

interface HomePageProps {
  storeSettings: StoreSettings;
  categories: Category[];
  products: Product[];
  activeCategory: CategorySlug;
  searchQuery: string;
  sortBy: SortOption;
  isLoadingProducts: boolean;
  getProductQuantityInCart: (productId: string) => number;
  onCategoryChange: (category: CategorySlug) => void;
  onSearchChange: (value: string) => void;
  onSortChange: (sort: SortOption) => void;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (product: Product) => void;
  onResetFilters: () => void;
}

export function HomePage({
  storeSettings,
  categories,
  products,
  activeCategory,
  searchQuery,
  sortBy,
  isLoadingProducts,
  getProductQuantityInCart,
  onCategoryChange,
  onSearchChange,
  onSortChange,
  onOpenProduct,
  onAddToCart,
  onResetFilters,
}: HomePageProps) {
  const scrollToCatalog = () => {
    const el = document.getElementById('catalog');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <HeroSection
        storeSettings={storeSettings}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onExploreCatalog={scrollToCatalog}
        onOpenFeaturedBundle={() => onOpenProduct('kenan-essential-device-bundle')}
      />

      <section
        id="catalog"
        className="scroll-mt-16 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8"
      >
        <CatalogToolbar
          categories={categories}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          sortBy={sortBy}
          resultCount={products.length}
          onCategoryChange={onCategoryChange}
          onSearchChange={onSearchChange}
          onSortChange={onSortChange}
        />

        {isLoadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[var(--color-studio)]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 bg-[var(--color-surface-muted)] rounded" />
                  <div className="h-5 w-3/4 bg-[var(--color-surface-muted)] rounded" />
                  <div className="h-4 w-full bg-[var(--color-surface-muted)] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <ProductGrid
            products={products}
            getProductQuantityInCart={getProductQuantityInCart}
            onOpenProduct={onOpenProduct}
            onAddToCart={onAddToCart}
            onResetFilters={onResetFilters}
          />
        )}
      </section>

      <StoreHighlights />
    </>
  );
}
