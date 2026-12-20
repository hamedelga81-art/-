const HIGHLIGHTS = [
  {
    title: 'ضمان لمدة سنتين',
    description: 'صيانة واستبدال ضد عيوب التصنيع لجميع الأجهزة.',
  },
  {
    title: 'تأكيد ودفع عند الاتفاق',
    description: 'نراجع طلبك ونتواصل معك لتنسيق التوصيل والدفع خارج المنصة.',
  },
  {
    title: 'مواصفات واضحة',
    description: 'تفاصيل كاملة وتوافق موثق لكل منتج قبل الطلب.',
  },
];

export function StoreHighlights() {
  return (
    <section className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface)]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {HIGHLIGHTS.map((item) => (
            <div key={item.title} className="space-y-1.5">
              <h3 className="text-sm font-semibold text-[var(--color-ink)]">{item.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
