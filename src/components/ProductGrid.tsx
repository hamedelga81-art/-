import { SearchX } from 'lucide-react';
import type { Product } from '../types/store';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  getProductQuantityInCart: (productId: string) => number;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (product: Product) => boolean;
  onResetFilters: () => void;
}

export function ProductGrid({
  products,
  getProductQuantityInCart,
  onOpenProduct,
  onAddToCart,
  onResetFilters,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl py-16 px-6 text-center flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-[var(--color-surface-muted)] flex items-center justify-center text-[var(--color-ink-muted)]">
          <SearchX className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="space-y-1.5 max-w-sm">
          <h3 className="text-base font-semibold text-[var(--color-ink)]">
            لم نجد منتجات مطابقة لبحثك
          </h3>
          <p className="text-sm text-[var(--color-ink-muted)]">
            جرّب استخدام كلمات بحث مختلفة أو عرض جميع التصنيفات المتاحة.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetFilters}
          className="px-5 py-2.5 min-h-[40px] rounded-lg bg-[#0F1115] dark:bg-[var(--color-accent)] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors cursor-pointer"
        >
          عرض جميع المنتجات
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          inCartQty={getProductQuantityInCart(product.id)}
          onOpenProduct={onOpenProduct}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
}
