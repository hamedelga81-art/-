import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { api, ApiError } from '../services/api';
import type { AuthUser, CartItem, CartSummary, Order } from '../types/store';
import { formatPrice, ORDER_STATUS_LABELS } from '../utils/format';
import { ProductImage } from '../components/ProductImage';

interface CheckoutPageProps {
  items: CartItem[];
  summary: CartSummary;
  authToken: string | null;
  currentUser: AuthUser | null;
  onOrderCreated: (order: Order) => void;
  onGoHome: () => void;
  onOpenAccount: () => void;
  onOpenLogin: () => void;
}

export function CheckoutPage({
  items,
  summary,
  authToken,
  currentUser,
  onOrderCreated,
  onGoHome,
  onOpenAccount,
  onOpenLogin,
}: CheckoutPageProps) {
  const [customerName, setCustomerName] = useState(currentUser?.fullName ?? '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? '');
  const [city, setCity] = useState('');
  const [shippingAddress, setShippingAddress] = useState(currentUser?.address ?? '');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const result = await api.createOrder(
        {
          customerName,
          customerPhone,
          shippingAddress,
          city,
          notes,
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        },
        authToken,
      );

      setConfirmedOrder(result.order);
      onOrderCreated(result.order);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'تعذر إرسال الطلب، يرجى التحقق من البيانات والمحاولة مرة أخرى.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-[600px] mx-auto bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-6 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-[var(--color-ink)]">
              تم استلام طلبك بنجاح
            </h1>
            <p className="text-sm text-[var(--color-ink-muted)]">
              رقم الطلب:{' '}
              <span dir="ltr" className="font-mono font-semibold text-[var(--color-ink)]">
                {confirmedOrder.orderNumber}
              </span>
              <span className="mx-2 text-[var(--color-border-subtle)]">·</span>
              <span>الحالة: {ORDER_STATUS_LABELS[confirmedOrder.status]}</span>
            </p>
          </div>

          <div className="text-right p-4 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-[var(--color-ink-muted)]">الاسم</span>
              <span className="font-medium text-[var(--color-ink)]">
                {confirmedOrder.customerName}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[var(--color-ink-muted)]">الهاتف</span>
              <span dir="ltr" className="font-medium text-[var(--color-ink)]">
                {confirmedOrder.customerPhone}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[var(--color-ink-muted)]">طريقة الدفع</span>
              <span className="font-medium text-[var(--color-ink)]">
                {confirmedOrder.paymentMethodLabel}
              </span>
            </div>
            <div className="flex justify-between gap-4 pt-2 border-t border-[var(--color-border-subtle)] font-bold">
              <span className="text-[var(--color-ink)]">الإجمالي</span>
              <span className="tabular-nums text-[var(--color-ink)]">
                {formatPrice(confirmedOrder.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onGoHome}
              className="px-6 py-2.5 min-h-[42px] rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              العودة إلى المتجر
            </button>
            {currentUser ? (
              <button
                type="button"
                onClick={onOpenAccount}
                className="px-5 py-2.5 min-h-[42px] rounded-lg border border-[var(--color-border-subtle)] text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer"
              >
                متابعة طلباتي
              </button>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  if (!currentUser || !authToken) {
    return (
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5">
        <h1 className="text-2xl font-bold text-[var(--color-ink)]">يرجى تسجيل الدخول أولاً</h1>
        <p className="text-sm text-[var(--color-ink-muted)] max-w-md mx-auto">
          لإتمام طلبك وحفظه في حسابك، يرجى تسجيل الدخول أو إنشاء حساب عميل جديد.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenLogin}
            className="px-6 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
          >
            تسجيل الدخول
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="px-5 py-2.5 rounded-lg border border-[var(--color-border-subtle)] text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
          >
            العودة للمتجر
          </button>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[var(--color-ink)]">سلة المشتريات فارغة</h1>
        <p className="text-sm text-[var(--color-ink-muted)]">
          أضف منتجاً واحداً على الأقل لإتمام الطلب.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="px-6 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
        >
          تصفح المنتجات
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
          <span>العودة إلى المتجر</span>
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">إتمام الطلب</h1>
        <p className="text-sm text-[var(--color-ink-muted)]">
          لا توجد بوابات دفع إلكتروني؛ يتم التواصل معك لتأكيد الطلب وترتيب الدفع عند التوصيل.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-6 sm:p-8 space-y-5"
        >
          <h2 className="text-lg font-semibold text-[var(--color-ink)]">بيانات المستلم والعنوان</h2>

          {error ? (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/25 text-sm text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="co-name"
                className="block text-sm font-medium text-[var(--color-ink)]"
              >
                اسم العميل
              </label>
              <input
                id="co-name"
                type="text"
                required
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="الاسم الثلاثي أو الكامل"
                className="w-full h-11 px-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="co-phone"
                className="block text-sm font-medium text-[var(--color-ink)]"
              >
                رقم الهاتف
              </label>
              <input
                id="co-phone"
                type="tel"
                required
                dir="ltr"
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
                placeholder="+966 5X XXX XXXX"
                className="w-full h-11 px-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] text-right"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="co-city"
              className="block text-sm font-medium text-[var(--color-ink)]"
            >
              المدينة
            </label>
            <input
              id="co-city"
              type="text"
              required
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="مثال: الرياض، جدة، الدمام..."
              className="w-full h-11 px-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="co-address"
              className="block text-sm font-medium text-[var(--color-ink)]"
            >
              العنوان التفصيلي
            </label>
            <textarea
              id="co-address"
              required
              rows={3}
              value={shippingAddress}
              onChange={(event) => setShippingAddress(event.target.value)}
              placeholder="الحي، اسم الشارع، رقم المبنى أو الشقة"
              className="w-full p-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="co-notes"
              className="block text-sm font-medium text-[var(--color-ink)]"
            >
              ملاحظات التوصيل (اختياري)
            </label>
            <input
              id="co-notes"
              type="text"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="مثال: أفضل وقت للتواصل مساءً"
              className="w-full h-11 px-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
            />
          </div>

          <div className="p-4 rounded-lg bg-[var(--color-surface-muted)] text-xs leading-relaxed text-[var(--color-ink-muted)]">
            <strong className="text-[var(--color-ink)] block mb-1">آلية الدفع:</strong>
            الدفع يكون خارج المنصة بالكامل عند الاتفاق على طريقة التوصيل. لن يُطلب منك إدخال أي
            بطاقة بنكية أو بيانات دفع إلكتروني.
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-12 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'جاري تسجيل الطلب...' : `تأكيد الطلب (${formatPrice(summary.total)})`}
          </button>
        </form>

        {/* Summary */}
        <aside className="lg:col-span-5 bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-6 space-y-5">
          <h2 className="text-lg font-semibold text-[var(--color-ink)]">ملخص السلة</h2>

          <ul className="divide-y divide-[var(--color-border-subtle)]">
            {items.map((item) => (
              <li key={item.key} className="py-3 first:pt-0 flex items-center gap-3">
                <div className="w-14 h-14 rounded-lg bg-[var(--color-studio)] overflow-hidden shrink-0">
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.nameAr}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--color-ink)] truncate">
                    {item.nameAr}
                  </p>
                  <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                    {item.variantNameAr} · الكمية: {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold text-[var(--color-ink)] tabular-nums whitespace-nowrap">
                  {formatPrice(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-[var(--color-border-subtle)] space-y-2 text-sm">
            <div className="flex justify-between text-[var(--color-ink-muted)]">
              <span>المجموع الفرعي</span>
              <span className="tabular-nums text-[var(--color-ink)] font-medium">
                {formatPrice(summary.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[var(--color-ink-muted)]">
              <span>الشحن</span>
              <span className="tabular-nums text-[var(--color-ink)] font-medium">
                {summary.shippingFee === 0 ? 'مجاني' : formatPrice(summary.shippingFee)}
              </span>
            </div>
            <div className="pt-2 border-t border-[var(--color-border-subtle)] flex justify-between text-base font-bold text-[var(--color-ink)]">
              <span>الإجمالي</span>
              <span className="tabular-nums">{formatPrice(summary.total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
