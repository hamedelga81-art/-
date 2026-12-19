const HIGHLIGHTS = [
  {
    number: '01',
    title: 'ضمان رسمي لمدة سنتين',
    description:
      'جميع الأجهزة المختارة مشمولة بضمان الصيانة والاستبدال ضد عيوب التصنيع.',
  },
  {
    number: '02',
    title: 'الدفع عند الاتفاق على التوصيل',
    description:
      'نؤكد طلبك مباشرةً عبر الهاتف ويتم ترتيب الدفع خارج المنصة عند استلام الطلب.',
  },
  {
    number: '03',
    title: 'دعم واستشارة قبل الشراء',
    description:
      'مواصفات واضحة وتوافق موثق لكل منتج لمساعدتك على اختيار الجهاز الأنسب.',
  },
];

export function StoreHighlights() {
  return (
    <section className="bg-[var(--color-surface)] border-t border-[var(--color-border-subtle)]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0 md:divide-x md:divide-x-reverse md:divide-[var(--color-border-subtle)]">
          {HIGHLIGHTS.map((item) => (
            <div key={item.number} className="md:px-8 first:md:pr-0 last:md:pl-0 space-y-2.5">
              <span className="font-mono text-xs text-[var(--color-accent)] tabular-nums block">
                {item.number}.
              </span>
              <h3 className="text-base font-semibold text-[var(--color-ink)]">{item.title}</h3>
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
