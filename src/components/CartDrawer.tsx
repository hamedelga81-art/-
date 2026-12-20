import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, CartSummary } from '../types/store';
import { formatPrice } from '../utils/format';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  isAuthenticated: boolean;
  items: CartItem[];
  summary: CartSummary;
  onClose: () => void;
  onOpenLogin: () => void;
  onUpdateQuantity: (itemKey: string, nextQuantity: number) => void;
  onRemoveItem: (itemKey: string) => void;
  onClearCart: () => void;
  onOpenProduct: (slug: string) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  isAuthenticated,
  items,
  summary,
  onClose,
  onOpenLogin,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOpenProduct,
  onProceedToCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="سلة المشتريات">
      <button
        type="button"
        aria-label="إغلاق سلة المشتريات"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity cursor-pointer"
      />

      <aside className="relative mr-auto h-full w-full max-w-[440px] bg-[var(--color-surface)] shadow-2xl flex flex-col border-r border-[var(--color-border-subtle)]">
        <div className="px-6 py-4 border-b border-[var(--color-border-subtle)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-bold text-[var(--color-ink)]">سلة المشتريات</h2>
            {isAuthenticated ? (
              <span className="text-sm text-[var(--color-ink-muted)] tabular-nums">
                ({summary.itemCount})
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {isAuthenticated && items.length > 0 ? (
          <div className="px-6 py-3 bg-[var(--color-surface-muted)] border-b border-[var(--color-border-subtle)] text-xs text-[var(--color-ink-muted)]">
            {summary.amountToFreeShipping === 0 ? (
              <p className="text-[var(--color-accent)] font-medium">
                طلبك مؤهل للشحن المجاني.
              </p>
            ) : (
              <p className="tabular-nums">
                أضف منتجات بقيمة{' '}
                <span className="font-semibold text-[var(--color-ink)]">
                  {formatPrice(summary.amountToFreeShipping)}
                </span>{' '}
                للحصول على شحن مجاني.
              </p>
            )}
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {!isAuthenticated ? (
            <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[var(--color-surface-muted)] flex items-center justify-center text-[var(--color-ink-muted)]">
                <ShoppingBag className="w-6 h-6 stroke-[1.6]" aria-hidden="true" />
              </div>
              <div className="space-y-1.5 max-w-xs">
                <p className="text-base font-semibold text-[var(--color-ink)]">
                  سجّل دخولك أولاً
                </p>
                <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
                  لإضافة المنتجات إلى السلة وإتمام طلبك، يرجى تسجيل الدخول إلى حسابك.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLogin();
                }}
                className="px-6 py-2.5 min-h-[42px] rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                تسجيل الدخول
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[var(--color-surface-muted)] flex items-center justify-center text-[var(--color-ink-muted)]">
                <ShoppingBag className="w-6 h-6 stroke-[1.6]" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-semibold text-[var(--color-ink)]">
                  سلتك فارغة حالياً
                </p>
                <p className="text-sm text-[var(--color-ink-muted)]">
                  أضف أجهزتك المفضلة من المتجر لعرضها وإدارة كمياتها هنا.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 min-h-[42px] rounded-lg bg-[#0F1115] dark:bg-[var(--color-accent)] text-white text-sm font-medium hover:bg-[#1D4ED8] transition-colors cursor-pointer"
              >
                متابعة التصفح
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-border-subtle)]">
              {items.map((item) => (
                <li key={item.key} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenProduct(item.productSlug);
                    }}
                    className="w-20 h-20 rounded-lg bg-[var(--color-studio)] overflow-hidden shrink-0 cursor-pointer"
                  >
                    <ProductImage
                      src={item.imageUrl}
                      alt={item.nameAr}
                      fallbackLabel={item.nameAr}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenProduct(item.productSlug);
                          }}
                          className="text-right text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)] transition-colors line-clamp-1 cursor-pointer"
                        >
                          {item.nameAr}
                        </button>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
                          <span
                            aria-hidden="true"
                            className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: item.variantColorHex }}
                          />
                          <span className="truncate">{item.variantNameAr}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`حذف ${item.nameAr} من السلة`}
                        className="p-1.5 text-[var(--color-ink-subtle)] hover:text-red-500 transition-colors rounded-md hover:bg-red-500/10 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-[var(--color-border-subtle)] rounded-lg bg-[var(--color-canvas)]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
                          aria-label={`تقليل كمية ${item.nameAr}`}
                          className="w-8 h-8 inline-flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] rounded-r-lg transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span
                          className="w-8 text-center text-xs font-semibold text-[var(--color-ink)] tabular-nums"
                          aria-live="polite"
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.maxStock}
                          onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                          aria-label={`زيادة كمية ${item.nameAr}`}
                          className="w-8 h-8 inline-flex items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] rounded-l-lg transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="text-left">
                        <span className="text-sm font-bold text-[var(--color-ink)] tabular-nums whitespace-nowrap">
                          {formatPrice(item.unitPrice * item.quantity)}
                        </span>
                        {item.quantity > 1 ? (
                          <span className="block text-[11px] text-[var(--color-ink-subtle)] tabular-nums">
                            {formatPrice(item.unitPrice)} / للقطعة
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {isAuthenticated && items.length > 0 ? (
          <div className="px-6 py-5 border-t border-[var(--color-border-subtle)] bg-[var(--color-canvas)] space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[var(--color-ink-muted)]">
                <span>المجموع الفرعي</span>
                <span className="tabular-nums font-medium text-[var(--color-ink)]">
                  {formatPrice(summary.subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[var(--color-ink-muted)]">
                <span>الشحن التقديري</span>
                <span className="tabular-nums font-medium text-[var(--color-ink)]">
                  {summary.shippingFee === 0 ? 'مجاني' : formatPrice(summary.shippingFee)}
                </span>
              </div>
              <div className="pt-2.5 border-t border-[var(--color-border-subtle)] flex items-center justify-between text-base font-bold text-[var(--color-ink)]">
                <span>الإجمالي</span>
                <span className="tabular-nums">{formatPrice(summary.total)}</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="w-full h-11 px-4 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                إتمام الطلب
              </button>

              <p className="text-[11px] text-center text-[var(--color-ink-muted)]">
                الدفع خارج المنصة عند الاتفاق على طريقة التوصيل
              </p>

              <div className="flex items-center justify-between gap-3 pt-0.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
                >
                  متابعة التسوق
                </button>
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-medium text-[var(--color-ink-subtle)] hover:text-red-500 transition-colors cursor-pointer"
                >
                  إفراغ السلة
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
