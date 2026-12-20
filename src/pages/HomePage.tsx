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
  onSearchSubmit: (value: string) => boolean;
  onSortChange: (sort: SortOption) => void;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (product: Product) => boolean;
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
  onSearchSubmit,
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
        onSearchSubmit={onSearchSubmit}
        onExploreCatalog={scrollToCatalog}
      />

      <section
        id="catalog"
        className="scroll-mt-16 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10"
      >
        <CatalogToolbar
          categories={categories}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          sortBy={sortBy}
          resultCount={products.length}
          onCategoryChange={onCategoryChange}
          onSearchChange={onSearchChange}
          onSearchSubmit={onSearchSubmit}
          onSortChange={onSortChange}
        />

        {isLoadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
            {[1, 2, 3].map((slot) => (
              <div key={slot} className="space-y-4 animate-pulse">
                <div className="aspect-[4/3] rounded-2xl bg-[var(--color-studio)]" />
                <div className="space-y-2">
                  <div className="h-3 w-20 bg-[var(--color-surface-muted)] rounded" />
                  <div className="h-5 w-3/4 bg-[var(--color-surface-muted)] rounded" />
                  <div className="h-4 w-1/3 bg-[var(--color-surface-muted)] rounded" />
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
