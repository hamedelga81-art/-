import { useEffect, useState } from 'react';
import { LogOut, Package } from 'lucide-react';
import { api, ApiError } from '../services/api';
import type { AuthUser, Order } from '../types/store';
import {
  formatOrderDate,
  formatPrice,
  ORDER_STATUS_CLASSES,
  ORDER_STATUS_LABELS,
} from '../utils/format';

interface AccountPageProps {
  authToken: string | null;
  currentUser: AuthUser | null;
  onUserUpdated: (user: AuthUser) => void;
  onLogout: () => void;
  onGoLogin: () => void;
  onGoHome: () => void;
}

export function AccountPage({
  authToken,
  currentUser,
  onUserUpdated,
  onLogout,
  onGoLogin,
  onGoHome,
}: AccountPageProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [address, setAddress] = useState(currentUser?.address ?? '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(currentUser?.fullName ?? '');
    setPhone(currentUser?.phone ?? '');
    setAddress(currentUser?.address ?? '');
  }, [currentUser]);

  useEffect(() => {
    if (!authToken || !currentUser) {
      setLoadingOrders(false);
      return;
    }

    let active = true;
    setLoadingOrders(true);
    api
      .getMyOrders(authToken)
      .then((res) => {
        if (active) setOrders(res.orders);
      })
      .catch(() => {
        if (active) setOrders([]);
      })
      .finally(() => {
        if (active) setLoadingOrders(false);
      });

    return () => {
      active = false;
    };
  }, [authToken, currentUser]);

  if (!authToken || !currentUser) {
    return (
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[var(--color-ink)]">تسجيل الدخول مطلوب</h1>
        <p className="text-sm text-[var(--color-ink-muted)]">
          سجّل دخولك عبر بوابة العملاء لمتابعة طلباتك وتعديل بيانات حسابك.
        </p>
        <button
          type="button"
          onClick={onGoLogin}
          className="px-6 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
        >
          الانتقال لدخول العملاء
        </button>
      </section>
    );
  }

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setProfileNotice(null);
    setProfileError(null);
    setSavingProfile(true);
    try {
      const res = await api.updateMe(authToken, { fullName, phone, address });
      onUserUpdated(res.user);
      setProfileNotice('تم حفظ بيانات حسابك بنجاح.');
    } catch (err) {
      setProfileError(err instanceof ApiError ? err.message : 'تعذر تحديث البيانات.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--color-border-subtle)]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
            حسابي وطلباتي
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            <span dir="ltr">{currentUser.email}</span>
            <span className="mx-2 text-[var(--color-border-subtle)]">·</span>
            <span>{currentUser.role === 'admin' ? 'مدير' : 'عميل'}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[var(--color-border-subtle)] text-sm font-medium text-[var(--color-ink)] hover:text-red-500 hover:border-red-500/40 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>تسجيل الخروج</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profile Editor */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-4 bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-[var(--color-ink)]">البيانات الشخصية</h2>

          {profileNotice ? (
            <p className="text-xs p-3 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              {profileNotice}
            </p>
          ) : null}
          {profileError ? (
            <p className="text-xs p-3 rounded-lg bg-red-500/10 text-red-700 dark:text-red-400">
              {profileError}
            </p>
          ) : null}

          <div className="space-y-1.5">
            <label htmlFor="acc-name" className="block text-xs font-medium text-[var(--color-ink-muted)]">
              الاسم الكامل
            </label>
            <input
              id="acc-name"
              type="text"
              required
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="acc-phone" className="block text-xs font-medium text-[var(--color-ink-muted)]">
              رقم الهاتف
            </label>
            <input
              id="acc-phone"
              type="tel"
              dir="ltr"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] text-right"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="acc-addr" className="block text-xs font-medium text-[var(--color-ink-muted)]">
              العنوان الافتراضي
            </label>
            <textarea
              id="acc-addr"
              rows={2}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              className="w-full p-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="w-full h-10 rounded-lg bg-[#0F1115] dark:bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors disabled:opacity-60 cursor-pointer"
          >
            {savingProfile ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </button>
        </form>

        {/* Customer Orders List */}
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-lg font-semibold text-[var(--color-ink)]">
            طلباتي ({orders.length})
          </h2>

          {loadingOrders ? (
            <div className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-10 text-center text-sm text-[var(--color-ink-muted)]">
              جاري تحميل طلباتك...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-12 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[var(--color-surface-muted)] flex items-center justify-center text-[var(--color-ink-muted)]">
                <Package className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-sm text-[var(--color-ink-muted)]">
                لم تقم بإجراء أي طلبات بعد من هذا الحساب.
              </p>
              <button
                type="button"
                onClick={onGoHome}
                className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] cursor-pointer"
              >
                تصفح المتجر
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--color-border-subtle)]">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span dir="ltr" className="font-mono font-semibold text-[var(--color-ink)]">
                        {order.orderNumber}
                      </span>
                      <span className="text-[var(--color-border-subtle)]">·</span>
                      <span className="text-xs text-[var(--color-ink-muted)]">
                        {formatOrderDate(order.createdAt)}
                      </span>
                    </div>
                    <span className={`text-sm font-semibold ${ORDER_STATUS_CLASSES[order.status]}`}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </div>

                  <ul className="space-y-2 text-sm">
                    {order.items.map((item) => (
                      <li
                        key={`${order.id}-${item.productId}-${item.variantId}`}
                        className="flex items-center justify-between gap-4"
                      >
                        <span className="text-[var(--color-ink)]">
                          {item.nameAr}{' '}
                          <span className="text-[var(--color-ink-muted)] text-xs">
                            ({item.variantNameAr} × {item.quantity})
                          </span>
                        </span>
                        <span className="tabular-nums font-medium text-[var(--color-ink)]">
                          {formatPrice(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-3 border-t border-[var(--color-border-subtle)] flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-xs text-[var(--color-ink-muted)]">
                      {order.city ? `${order.city} · ` : ''}
                      {order.shippingAddress}
                    </span>
                    <span className="font-bold text-[var(--color-ink)] tabular-nums">
                      الإجمالي: {formatPrice(order.total)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
