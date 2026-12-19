import { useEffect, useState } from 'react';
import {
  LogOut,
  Mail,
  MapPin,
  Monitor,
  Moon,
  Phone,
  Sun,
  User,
  X,
} from 'lucide-react';
import { api, ApiError } from '../services/api';
import type { AuthUser, StoreSettings, ThemeMode } from '../types/store';

interface SettingsDrawerProps {
  isOpen: boolean;
  themeMode: ThemeMode;
  onThemeModeChange: (mode: ThemeMode) => void;
  authToken: string | null;
  currentUser: AuthUser | null;
  storeSettings: StoreSettings;
  onClose: () => void;
  onUserUpdated: (user: AuthUser) => void;
  onLogout: () => void;
  onOpenCustomerLogin: () => void;
  onOpenAccount: () => void;
  onOpenAdmin: () => void;
}

export function SettingsDrawer({
  isOpen,
  themeMode,
  onThemeModeChange,
  authToken,
  currentUser,
  storeSettings,
  onClose,
  onUserUpdated,
  onLogout,
  onOpenCustomerLogin,
  onOpenAccount,
  onOpenAdmin,
}: SettingsDrawerProps) {
  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFullName(currentUser?.fullName ?? '');
    setPhone(currentUser?.phone ?? '');
  }, [currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSaveAccount = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!authToken || !currentUser) return;
    setSaving(true);
    setFeedback(null);
    setError(null);
    try {
      const res = await api.updateMe(authToken, {
        fullName,
        phone,
        address: currentUser.address,
      });
      onUserUpdated(res.user);
      setFeedback('تم تحديث بيانات الحساب.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'تعذر حفظ التغييرات.');
    } finally {
      setSaving(false);
    }
  };

  const themeOptions: Array<{ mode: ThemeMode; label: string; icon: React.ReactNode }> = [
    { mode: 'light', label: 'فاتح', icon: <Sun className="w-4 h-4" aria-hidden="true" /> },
    { mode: 'dark', label: 'داكن', icon: <Moon className="w-4 h-4" aria-hidden="true" /> },
    { mode: 'system', label: 'تلقائي', icon: <Monitor className="w-4 h-4" aria-hidden="true" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label="إعدادات الموقع"
    >
      <button
        type="button"
        aria-label="إغلاق الإعدادات"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px] cursor-pointer"
      />

      <aside className="relative mr-auto h-full w-full max-w-[420px] bg-[var(--color-surface)] border-r border-[var(--color-border-subtle)] shadow-2xl flex flex-col">
        <div className="px-6 py-4 border-b border-[var(--color-border-subtle)] flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--color-ink)]">إعدادات الموقع</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          {/* 1. Theme / Appearance */}
          <section className="space-y-3">
            <div className="space-y-0.5">
              <h3 className="text-sm font-semibold text-[var(--color-ink)]">المظهر</h3>
              <p className="text-xs text-[var(--color-ink-muted)]">
                يتم حفظ اختيارك وتطبيقه على جميع الصفحات تلقائياً.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[var(--color-surface-muted)] rounded-lg">
              {themeOptions.map((option) => {
                const active = themeMode === option.mode;
                return (
                  <button
                    key={option.mode}
                    type="button"
                    onClick={() => onThemeModeChange(option.mode)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                        : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {option.icon}
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Account Settings */}
          <section className="space-y-4 pt-6 border-t border-[var(--color-border-subtle)]">
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">إعدادات الحساب</h3>

            {currentUser && authToken ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)]">
                  <div className="w-10 h-10 rounded-full bg-[var(--color-surface-muted)] flex items-center justify-center text-[var(--color-ink)] shrink-0">
                    <User className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--color-ink)] truncate">
                      {currentUser.fullName}
                    </p>
                    <p dir="ltr" className="text-xs text-[var(--color-ink-muted)] truncate text-right">
                      {currentUser.email}
                    </p>
                  </div>
                </div>

                {feedback ? (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">{feedback}</p>
                ) : null}
                {error ? <p className="text-xs text-red-500">{error}</p> : null}

                <form onSubmit={handleSaveAccount} className="space-y-3">
                  <div className="space-y-1">
                    <label className="block text-xs text-[var(--color-ink-muted)]">الاسم</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-[var(--color-ink-muted)]">
                      رقم الهاتف
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] text-right"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full h-9 rounded-lg bg-[#0F1115] dark:bg-[var(--color-accent)] text-white text-xs font-semibold hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
                  >
                    {saving ? 'جاري الحفظ...' : 'حفظ بيانات الحساب'}
                  </button>
                </form>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (currentUser.role === 'admin') onOpenAdmin();
                      else onOpenAccount();
                    }}
                    className="font-semibold text-[var(--color-accent)] hover:underline cursor-pointer"
                  >
                    {currentUser.role === 'admin' ? 'فتح لوحة الإدارة' : 'عرض طلباتي'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 text-red-500 hover:underline cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>تسجيل الخروج</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
                  لم تقم بتسجيل الدخول حالياً. سجّل دخولك عبر بوابة العملاء لمتابعة طلباتك وإدارة
                  بياناتك.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCustomerLogin();
                  }}
                  className="w-full h-10 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] cursor-pointer"
                >
                  تسجيل الدخول / إنشاء حساب عميل
                </button>
              </div>
            )}
          </section>

          {/* 3. Store Information */}
          <section className="space-y-3 pt-6 border-t border-[var(--color-border-subtle)]">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--color-ink)]">إعدادات المتجر</h3>
              {currentUser?.role === 'admin' ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdmin();
                  }}
                  className="text-xs font-medium text-[var(--color-accent)] hover:underline cursor-pointer"
                >
                  تعديل
                </button>
              ) : null}
            </div>

            <div className="p-4 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] space-y-2.5 text-sm">
              <p dir="ltr" className="font-display font-bold text-[var(--color-ink)] text-right">
                {storeSettings.storeName}
              </p>
              {storeSettings.phone ? (
                <p className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                  <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span dir="ltr">{storeSettings.phone}</span>
                </p>
              ) : null}
              {storeSettings.contactEmail ? (
                <p className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                  <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span dir="ltr">{storeSettings.contactEmail}</span>
                </p>
              ) : null}
              {storeSettings.addressAr ? (
                <p className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{storeSettings.addressAr}</span>
                </p>
              ) : null}

              <div className="pt-2 flex flex-wrap gap-3 text-xs text-[var(--color-accent)]">
                {storeSettings.socialLinks.instagram ? (
                  <a href={storeSettings.socialLinks.instagram} target="_blank" rel="noreferrer" className="hover:underline">
                    Instagram
                  </a>
                ) : null}
                {storeSettings.socialLinks.x ? (
                  <a href={storeSettings.socialLinks.x} target="_blank" rel="noreferrer" className="hover:underline">
                    X
                  </a>
                ) : null}
                {storeSettings.socialLinks.whatsapp ? (
                  <a href={storeSettings.socialLinks.whatsapp} target="_blank" rel="noreferrer" className="hover:underline">
                    WhatsApp
                  </a>
                ) : null}
                {storeSettings.socialLinks.snapchat ? (
                  <a href={storeSettings.socialLinks.snapchat} target="_blank" rel="noreferrer" className="hover:underline">
                    Snapchat
                  </a>
                ) : null}
              </div>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
