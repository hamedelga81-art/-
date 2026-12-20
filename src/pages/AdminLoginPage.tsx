import { useEffect, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { api, ApiError } from '../services/api';
import type { AdminAuthStatus, AuthUser, StoreSettings } from '../types/store';

interface AdminLoginPageProps {
  storeSettings: StoreSettings;
  onAuthenticated: (token: string, user: AuthUser) => void;
  onGoHome: () => void;
}

export function AdminLoginPage({
  storeSettings,
  onAuthenticated,
  onGoHome,
}: AdminLoginPageProps) {
  const [status, setStatus] = useState<AdminAuthStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [fullName, setFullName] = useState('مدير المتجر');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getAdminStatus()
      .then((res) => {
        if (!active) return;
        setStatus(res);
        if (res.envEmailHint) {
          setEmail(res.envEmailHint);
        }
      })
      .catch(() => {
        if (active) {
          setStatus({ configured: true, managedByEnv: false, envEmailHint: null });
        }
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const isFirstRunSetup = status !== null && !status.configured;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (isFirstRunSetup && password !== confirmPassword) {
      setError('كلمتا المرور غير متطابقتين.');
      return;
    }

    setSubmitting(true);
    try {
      const result = isFirstRunSetup
        ? await api.bootstrapAdmin({ fullName, email, password })
        : await api.loginAdmin({ email, password });

      if (result.user.role !== 'admin') {
        setError('ليس لديك صلاحية الدخول إلى لوحة الإدارة.');
        return;
      }

      onAuthenticated(result.token, result.user);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'تعذر التحقق من صلاحيات الإدارة.',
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
              className="inline-flex items-center justify-center gap-1.5 font-display text-xs font-bold tracking-[0.08em] text-[var(--color-ink-muted)]"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-accent)]" aria-hidden="true" />
              <span>{storeSettings.storeName} · ADMIN</span>
            </p>
            <h1 className="text-2xl font-bold text-[var(--color-ink)]">
              {isFirstRunSetup ? 'تهيئة حساب المدير الأول' : 'بوابة دخول الإدارة'}
            </h1>
            <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
              {isFirstRunSetup
                ? 'لم يتم تعيين حساب مدير بعد. أنشئ كلمة مرور الإدارة لمرة واحدة الآن وسيُغلق هذا النموذج تلقائياً بعدها.'
                : 'مخصصة فقط لحسابات الإدارة المصرح لها. يتم التحقق من صلاحية المدير عبر الخادم.'}
            </p>
          </div>

          {error ? (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/25 text-sm text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          ) : null}

          {loadingStatus ? (
            <div className="py-8 text-center text-sm text-[var(--color-ink-muted)]">
              جاري التحقق من حالة بوابة الإدارة...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {isFirstRunSetup ? (
                <div className="space-y-1.5">
                  <label
                    htmlFor="adm-name"
                    className="block text-sm font-medium text-[var(--color-ink)]"
                  >
                    اسم المدير
                  </label>
                  <input
                    id="adm-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>
              ) : null}

              <div className="space-y-1.5">
                <label
                  htmlFor="adm-email"
                  className="block text-sm font-medium text-[var(--color-ink)]"
                >
                  بريد الإدارة الإلكتروني
                </label>
                <input
                  id="adm-email"
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@kenanstore.com"
                  className="w-full h-11 px-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:outline-none focus:border-[var(--color-accent)] text-right"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="adm-password"
                  className="block text-sm font-medium text-[var(--color-ink)]"
                >
                  كلمة المرور
                </label>
                <input
                  id="adm-password"
                  type="password"
                  required
                  minLength={isFirstRunSetup ? 10 : 1}
                  dir="ltr"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isFirstRunSetup ? '10 أحرف على الأقل' : '••••••••••'}
                  className="w-full h-11 px-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:outline-none focus:border-[var(--color-accent)] text-right"
                />
              </div>

              {isFirstRunSetup ? (
                <div className="space-y-1.5">
                  <label
                    htmlFor="adm-password-confirm"
                    className="block text-sm font-medium text-[var(--color-ink)]"
                  >
                    تأكيد كلمة المرور
                  </label>
                  <input
                    id="adm-password-confirm"
                    type="password"
                    required
                    minLength={10}
                    dir="ltr"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="أعد إدخال كلمة المرور"
                    className="w-full h-11 px-3.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:outline-none focus:border-[var(--color-accent)] text-right"
                  />
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-lg bg-[#0F1115] dark:bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? 'جاري التحقق...'
                  : isFirstRunSetup
                    ? 'حفظ كلمة مرور المدير والدخول'
                    : 'دخول لوحة الإدارة'}
              </button>
            </form>
          )}

          {!isFirstRunSetup ? (
            <p className="pt-4 border-t border-[var(--color-border-subtle)] text-center text-xs text-[var(--color-ink-subtle)]">
              لا يتوفر تسجيل عام لحسابات الإدارة من هذه الصفحة.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
