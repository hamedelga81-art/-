import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import type { Product } from '../types/store';
import { formatPrice } from '../utils/format';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  inCartQty: number;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (product: Product) => boolean;
}

export function ProductCard({
  product,
  inCartQty,
  onOpenProduct,
  onAddToCart,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const added = onAddToCart(product);
    if (!added) return;
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border-subtle)] p-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <button
        type="button"
        onClick={() => onOpenProduct(product.slug)}
        aria-label={`عرض تفاصيل ${product.nameAr}`}
        className="relative block w-full aspect-[4/3] rounded-xl bg-[var(--color-studio)] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
      >
        <ProductImage
          src={product.imageUrl}
          alt={product.imageAltAr}
          fallbackLabel={product.nameAr}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {product.tagAr ? (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[var(--color-surface)]/90 backdrop-blur-sm text-[11px] font-semibold text-[var(--color-ink)] shadow-sm">
            {product.tagAr}
          </span>
        ) : null}
      </button>

      <div className="flex flex-col flex-1 pt-4 gap-3">
        <div className="space-y-1 flex-1">
          <p className="text-xs text-[var(--color-ink-muted)] font-medium">
            {product.categoryNameAr}
          </p>

          <h3 className="text-base font-semibold text-[var(--color-ink)] leading-snug">
            <button
              type="button"
              onClick={() => onOpenProduct(product.slug)}
              className="text-right hover:text-[var(--color-accent)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] rounded-sm line-clamp-1"
            >
              {product.nameAr}
            </button>
          </h3>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--color-border-subtle)]">
          <div className="flex flex-col">
            <span className="text-[15px] font-bold text-[var(--color-ink)] tabular-nums whitespace-nowrap">
              {formatPrice(product.price, product.currency)}
            </span>
            {inCartQty > 0 ? (
              <span className="text-[11px] text-[var(--color-accent)] font-medium tabular-nums">
                في السلة: {inCartQty}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`أضف ${product.nameAr} إلى السلة`}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[36px] rounded-xl text-xs font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] ${
              justAdded
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-[var(--color-surface-muted)] text-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white dark:hover:bg-[var(--color-accent)]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>تمت الإضافة</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>أضف للسلة</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
