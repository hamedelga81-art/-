import { Mail, MapPin, Phone } from 'lucide-react';
import type { Category, CategorySlug, StoreSettings } from '../types/store';

interface FooterProps {
  storeSettings: StoreSettings;
  categories: Category[];
  onSelectCategory: (category: CategorySlug) => void;
  onGoHome: () => void;
  onOpenCustomerLogin: () => void;
  onOpenAdminLogin: () => void;
}

export function Footer({
  storeSettings,
  categories,
  onSelectCategory,
  onGoHome,
  onOpenCustomerLogin,
  onOpenAdminLogin,
}: FooterProps) {
  return (
    <footer className="bg-[var(--color-canvas)] border-t border-[var(--color-border-subtle)]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[var(--color-border-subtle)]">
          <div className="md:col-span-5 space-y-3">
            <button
              type="button"
              dir="ltr"
              onClick={onGoHome}
              className="font-display text-lg font-bold tracking-[0.04em] text-[var(--color-ink)] cursor-pointer hover:text-[var(--color-accent)] transition-colors"
            >
              {storeSettings.storeName}
            </button>
            <p className="text-sm leading-relaxed text-[var(--color-ink-muted)] max-w-sm">
              متجر إلكتروني متخصص في الهواتف، السماعات، الساعات الذكية، والإكسسوارات اليومية.
              يتم تأكيد الطلبات والدفع خارج المنصة عند الاتفاق على طريقة التوصيل.
            </p>
            <div className="space-y-1.5 pt-2 text-xs text-[var(--color-ink-muted)]">
              {storeSettings.phone ? (
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span dir="ltr">{storeSettings.phone}</span>
                </p>
              ) : null}
              {storeSettings.contactEmail ? (
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span dir="ltr">{storeSettings.contactEmail}</span>
                </p>
              ) : null}
              {storeSettings.addressAr ? (
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{storeSettings.addressAr}</span>
                </p>
              ) : null}
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-sm font-semibold text-[var(--color-ink)]">التصنيفات</h4>
            <ul className="flex flex-wrap md:flex-col gap-x-6 gap-y-2 text-sm text-[var(--color-ink-muted)]">
              {categories.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category.slug)}
                    className="hover:text-[var(--color-ink)] transition-colors cursor-pointer"
                  >
                    {category.nameAr}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-sm font-semibold text-[var(--color-ink)]">روابط سريعة</h4>
            <ul className="flex flex-col gap-2 text-sm text-[var(--color-ink-muted)]">
              <li>
                <button
                  type="button"
                  onClick={onOpenCustomerLogin}
                  className="hover:text-[var(--color-ink)] transition-colors cursor-pointer"
                >
                  بوابة دخول العملاء
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdminLogin}
                  className="hover:text-[var(--color-ink)] transition-colors cursor-pointer"
                >
                  بوابة دخول الإدارة
                </button>
              </li>
            </ul>

            <div className="pt-2 flex flex-wrap gap-4 text-xs text-[var(--color-ink-muted)]">
              {storeSettings.socialLinks.instagram ? (
                <a
                  href={storeSettings.socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[var(--color-accent)] transition-colors"
                >
                  Instagram
                </a>
              ) : null}
              {storeSettings.socialLinks.x ? (
                <a
                  href={storeSettings.socialLinks.x}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[var(--color-accent)] transition-colors"
                >
                  X
                </a>
              ) : null}
              {storeSettings.socialLinks.whatsapp ? (
                <a
                  href={storeSettings.socialLinks.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[var(--color-accent)] transition-colors"
                >
                  WhatsApp
                </a>
              ) : null}
              {storeSettings.socialLinks.snapchat ? (
                <a
                  href={storeSettings.socialLinks.snapchat}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[var(--color-accent)] transition-colors"
                >
                  Snapchat
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[var(--color-ink-subtle)]">
          <p>© {new Date().getFullYear()} {storeSettings.storeName}. جميع الحقوق محفوظة.</p>
          <p>شحن مجاني للطلبات بقيمة {storeSettings.freeShippingThreshold} ر.س فأكثر</p>
        </div>
      </div>
    </footer>
  );
}
