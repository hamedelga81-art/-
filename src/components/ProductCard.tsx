import { useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import type { Product } from '../types/store';
import { formatPrice } from '../utils/format';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  inCartQty: number;
  onOpenProduct: (slug: string) => void;
  onAddToCart: (product: Product) => void;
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
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl overflow-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(15,17,21,0.08)] dark:hover:shadow-[0_10px_28px_rgba(0,0,0,0.4)]">
      <button
        type="button"
        onClick={() => onOpenProduct(product.slug)}
        aria-label={`عرض تفاصيل ${product.nameAr}`}
        className="relative block w-full aspect-[4/3] bg-[var(--color-studio)] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-accent)]"
      >
        <ProductImage
          src={product.imageUrl}
          alt={product.imageAltAr}
          fallbackLabel={product.nameAr}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="flex flex-col flex-1 p-5 gap-4">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
            <span>
              {product.categoryNameAr}
              {product.tagAr ? (
                <>
                  <span className="mx-1.5 text-[var(--color-border-subtle)]" aria-hidden="true">·</span>
                  <span className="text-[var(--color-accent)] font-medium">{product.tagAr}</span>
                </>
              ) : null}
            </span>
            <span dir="ltr" className="font-mono text-[11px] text-[var(--color-ink-subtle)]">
              {product.sku}
            </span>
          </div>

          <h3 className="text-base font-semibold text-[var(--color-ink)] leading-snug">
            <button
              type="button"
              onClick={() => onOpenProduct(product.slug)}
              className="text-right hover:text-[var(--color-accent)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] rounded-sm"
            >
              {product.nameAr}
            </button>
          </h3>

          <p className="text-[13px] leading-relaxed text-[var(--color-ink-muted)] line-clamp-2">
            {product.shortDescriptionAr}
          </p>
        </div>

        <div className="pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-[15px] font-bold text-[var(--color-ink)] tabular-nums whitespace-nowrap">
              {formatPrice(product.price, product.currency)}
            </span>
            {inCartQty > 0 ? (
              <span className="text-[11px] text-[var(--color-accent)] font-medium tabular-nums">
                في السلة: {inCartQty}
              </span>
            ) : (
              <span className="text-[11px] text-[var(--color-ink-subtle)]">
                {product.variants.length > 1
                  ? `${product.variants.length} ألوان`
                  : product.variants[0]?.nameAr}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg text-xs sm:text-[13px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)] ${
              justAdded
                ? 'bg-[#1D4ED8] text-white'
                : 'bg-[#0F1115] dark:bg-[var(--color-accent)] text-white hover:bg-[#1D4ED8] dark:hover:bg-[#2563EB]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>تمت الإضافة</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>أضف إلى السلة</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
