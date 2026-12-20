import { useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { api, ApiError } from '../services/api';
import type { AuthUser, StoreSettings } from '../types/store';

interface CustomerLoginPageProps {
  storeSettings: StoreSettings;
  onAuthenticated: (token: string, user: AuthUser) => void;
  onGoHome: () => void;
}

export function CustomerLoginPage({
  storeSettings,
  onAuthenticated,
  onGoHome,
}: CustomerLoginPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const result =
        mode === 'login'
          ? await api.loginCustomer({ email, password })
          : await api.registerCustomer({ fullName, phone, email, password });

      onAuthenticated(result.token, result.user);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'حدث خطأ أثناء الاتصال، يرجى المحاولة مرة أخرى.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-[460px] mx-auto space-y-6">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
          <span>العودة إلى المتجر</span>
        </button>

        <div className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2.5 text-center">
            <div className="flex justify-center">
              <BrandLogo
                logoUrl={storeSettings.logoUrl}
                storeName={storeSettings.storeName}
                sizeClass="w-12 h-12 rounded-xl"
              />
            </div>
            <p
              dir="ltr"
              className="font-display text-sm font-bold tracking-[0.06em] text-[var(--color-accent)]"
            >
              {storeSettings.storeName}
            </p>
            <h1 className="text-2xl font-bold text-[var(--color-ink)]">
              بوابة دخول العملاء
            </h1>
            <p className="text-sm text-[var(--color-ink-muted)]">
              سجّل دخولك أو أنشئ حساباً جديداً لإجراء الطلبات ومتابعة حالتها بسهولة.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="خيارات حساب العميل"
            className="grid grid-cols-2 gap-1 p-1 bg-[var(--color-surface-muted)] rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              حساب جديد
            </button>
          </div>

          {error ? (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/25 text-sm text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' ? (
              <>
                <div className="space-y-1.5">
                  <label
                    htmlFor="cust-name"
                    className="block text-sm font-medium text-[var(--color-ink)]"
                  >
                    الاسم الكامل
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="مثال: أحمد العتيبي"
                    className="w-full h-11 px-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="cust-phone"
                    className="block text-sm font-medium text-[var(--color-ink)]"
                  >
                    رقم الهاتف (اختياري)
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="+966 5X XXX XXXX"
                    className="w-full h-11 px-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:outline-none focus:border-[var(--color-accent)] text-right"
                  />
                </div>
              </>
            ) : null}

            <div className="space-y-1.5">
              <label
                htmlFor="cust-email"
                className="block text-sm font-medium text-[var(--color-ink)]"
              >
                البريد الإلكتروني
              </label>
              <input
                id="cust-email"
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                className="w-full h-11 px-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:outline-none focus:border-[var(--color-accent)] text-right"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cust-password"
                className="block text-sm font-medium text-[var(--color-ink)]"
              >
                كلمة المرور
              </label>
              <input
                id="cust-password"
                type="password"
                required
                minLength={mode === 'register' ? 8 : 1}
                dir="ltr"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={mode === 'register' ? '8 أحرف على الأقل' : '••••••••'}
                className="w-full h-11 px-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:outline-none focus:border-[var(--color-accent)] text-right"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'جاري المعالجة...'
                : mode === 'login'
                  ? 'تسجيل الدخول'
                  : 'إنشاء حساب عميل'}
            </button>
          </form>

          <p className="pt-4 border-t border-[var(--color-border-subtle)] flex items-center justify-center gap-1.5 text-xs text-[var(--color-ink-subtle)]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>هذه البوابة مخصصة للعملاء فقط لمتابعة طلباتهم</span>
          </p>
        </div>
      </div>
    </section>
  );
}
