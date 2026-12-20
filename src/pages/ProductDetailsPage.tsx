import { useEffect, useState } from 'react';
import { ArrowRight, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import type { CategorySlug, Product, ProductVariant } from '../types/store';
import { formatPrice } from '../utils/format';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';

interface ProductDetailsPageProps {
  product: Product | undefined;
  relatedProducts: Product[];
  getProductQuantityInCart: (productId: string, variantId?: string) => number;
  onOpenCart: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => boolean;
  onOpenProduct: (slug: string) => void;
  onGoHome: () => void;
  onSelectCategory: (category: CategorySlug) => void;
}

export function ProductDetailsPage({
  product,
  relatedProducts,
  getProductQuantityInCart,
  onAddToCart,
  onOpenCart,
  onOpenProduct,
  onGoHome,
  onSelectCategory,
}: ProductDetailsPageProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product?.variants[0]?.id ?? '',
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setSelectedVariantId(product?.variants[0]?.id ?? '');
    setQuantity(1);
    setJustAdded(false);
  }, [product?.id]);

  if (!product) {
    return (
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5">
        <h1 className="text-2xl font-bold text-[var(--color-ink)]">المنتج غير موجود</h1>
        <p className="text-sm text-[var(--color-ink-muted)]">
          لم نتمكن من العثور على المنتج المطلوب أو تم إخفاؤه من المتجر.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#0F1115] dark:bg-[var(--color-accent)] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
          <span>العودة إلى المتجر</span>
        </button>
      </section>
    );
  }

  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = product.price + (selectedVariant?.priceDelta ?? 0);
  const maxStock = Math.max(1, selectedVariant?.stockQty ?? 1);
  const inCartForVariant = getProductQuantityInCart(product.id, selectedVariant?.id);

  const handleAdd = () => {
    if (!selectedVariant) return;
    const added = onAddToCart(product, selectedVariant, quantity);
    if (!added) return;
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <div className="pb-24 md:pb-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-12">
        <nav
          aria-label="مسار التنقل"
          className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] text-[var(--color-ink-muted)]"
        >
          <button
            type="button"
            onClick={onGoHome}
            className="hover:text-[var(--color-ink)] transition-colors cursor-pointer"
          >
            الرئيسية
          </button>
          <span className="text-[var(--color-border-subtle)]" aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => onSelectCategory(product.categorySlug)}
            className="hover:text-[var(--color-ink)] transition-colors cursor-pointer"
          >
            {product.categoryNameAr}
          </button>
          <span className="text-[var(--color-border-subtle)]" aria-hidden="true">/</span>
          <span className="text-[var(--color-ink)] font-medium truncate max-w-[260px]">
            {product.nameAr}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
            <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-[var(--color-studio)] border border-[var(--color-border-subtle)]">
              <ProductImage
                src={product.imageUrl}
                alt={product.imageAltAr}
                fallbackLabel={product.nameAr}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-[var(--color-ink-muted)] px-1">
              <span>{product.brand}</span>
              <span dir="ltr" className="font-mono text-[var(--color-ink-subtle)]">
                {product.sku}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-7">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                <span>{product.categoryNameAr}</span>
                {product.tagAr ? (
                  <>
                    <span className="mx-2 text-[var(--color-border-subtle)]" aria-hidden="true">·</span>
                    <span className="text-[var(--color-accent)]">{product.tagAr}</span>
                  </>
                ) : null}
              </p>

              <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] leading-snug text-balance">
                {product.nameAr}
              </h1>

              <div className="flex items-baseline gap-3 pt-1">
                <span className="text-2xl font-bold text-[var(--color-ink)] tabular-nums">
                  {formatPrice(unitPrice, product.currency)}
                </span>
                <span className="text-xs text-[var(--color-ink-muted)]">
                  {product.inStock ? 'متوفر للطلب' : 'نفدت الكمية'}
                </span>
              </div>

              <p className="text-[15px] leading-[1.7] text-[var(--color-ink-muted)] pt-1">
                {product.descriptionAr}
              </p>
            </div>

            {selectedVariant ? (
              <div className="space-y-3 pt-5 border-t border-[var(--color-border-subtle)]">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[var(--color-ink)]">
                    اللون:{' '}
                    <span className="font-normal text-[var(--color-ink-muted)]">
                      {selectedVariant.nameAr}
                    </span>
                  </span>
                  <span className="text-xs text-[var(--color-ink-subtle)] tabular-nums">
                    متاح {selectedVariant.stockQty} قطع
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === selectedVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(variant.id);
                          setQuantity((prev) => Math.min(prev, Math.max(1, variant.stockQty)));
                        }}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg border text-sm transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[var(--color-ink)] bg-[var(--color-surface)] text-[var(--color-ink)] font-semibold'
                            : 'border-[var(--color-border-subtle)] bg-[var(--color-canvas)] text-[var(--color-ink-muted)] hover:border-[var(--color-ink-subtle)]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                        <span>{variant.nameAr}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="space-y-3 pt-5 border-t border-[var(--color-border-subtle)]">
              <div className="flex items-stretch gap-3">
                <div
                  className="inline-flex items-center border border-[var(--color-border-subtle)] rounded-lg bg-[var(--color-surface)] shrink-0"
                  aria-label="تحديد الكمية"
                >
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    aria-label="تقليل الكمية"
                    className="w-11 h-12 inline-flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] rounded-r-lg transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-[var(--color-ink)] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={quantity >= maxStock}
                    onClick={() => setQuantity((prev) => Math.min(maxStock, prev + 1))}
                    aria-label="زيادة الكمية"
                    className="w-11 h-12 inline-flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] rounded-l-lg transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className={`flex-1 h-12 px-6 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer ${
                    justAdded
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#0F1115] dark:bg-[var(--color-accent)] text-white hover:bg-[#1D4ED8] dark:hover:bg-[#2563EB]'
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>تمت الإضافة إلى السلة</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      <span>أضف إلى السلة</span>
                    </>
                  )}
                </button>
              </div>

              {inCartForVariant > 0 ? (
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-[var(--color-ink-muted)] tabular-nums">
                    موجود من هذا اللون في السلة: {inCartForVariant}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="font-semibold text-[var(--color-accent)] hover:underline underline-offset-4 cursor-pointer"
                  >
                    فتح سلة المشتريات
                  </button>
                </div>
              ) : null}
            </div>

            <div className="space-y-2.5 pt-5 border-t border-[var(--color-border-subtle)]">
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">أبرز المميزات</h2>
              <ul className="space-y-2 text-sm text-[var(--color-ink-muted)] list-disc pr-5">
                {product.highlightsAr.map((highlight) => (
                  <li key={highlight} className="leading-relaxed">
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 pt-5 border-t border-[var(--color-border-subtle)]">
              <h2 className="text-sm font-semibold text-[var(--color-ink)]">المواصفات التقنية</h2>
              <dl className="divide-y divide-[var(--color-border-subtle)] border-t border-b border-[var(--color-border-subtle)]">
                {product.specs.map((spec) => (
                  <div
                    key={spec.labelAr}
                    className="py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <dt className="text-[var(--color-ink-muted)] shrink-0">{spec.labelAr}</dt>
                    <dd className="text-[var(--color-ink)] font-medium text-left tabular-nums">
                      {spec.valueAr}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 ? (
          <section className="pt-12 border-t border-[var(--color-border-subtle)] space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
                منتجات قد تهمك
              </h2>
              <button
                type="button"
                onClick={onGoHome}
                className="text-sm font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-accent)] transition-colors cursor-pointer whitespace-nowrap"
              >
                عرض الكل
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {relatedProducts.map((related) => (
                <ProductCard
                  key={related.id}
                  product={related}
                  inCartQty={getProductQuantityInCart(related.id)}
                  onOpenProduct={onOpenProduct}
                  onAddToCart={(item) => {
                    if (item.variants[0]) {
                      return onAddToCart(item, item.variants[0], 1);
                    }
                    return false;
                  }}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <div className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-[var(--color-surface)]/95 backdrop-blur-sm border-t border-[var(--color-border-subtle)] px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-[11px] text-[var(--color-ink-muted)] truncate">
            {selectedVariant?.nameAr}
          </span>
          <span className="text-sm font-bold text-[var(--color-ink)] tabular-nums">
            {formatPrice(unitPrice, product.currency)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="px-5 py-2.5 min-h-[42px] rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          {justAdded ? 'تمت الإضافة' : 'أضف إلى السلة'}
        </button>
      </div>
    </div>
  );
}
