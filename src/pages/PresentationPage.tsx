import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Code2,
  Database,
  Download,
  GitBranch,
  Image as ImageIcon,
  Lock,
  MessageSquareText,
  MonitorPlay,
  Package,
  Plug,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
} from 'lucide-react';
import blueprintBgUrl from '../assets/images/ppt_blueprint_bg_1797700794241.jpg';
import heroIsometricUrl from '../assets/images/ppt_hero_isometric_1797700793299.jpg';
import {
  PRESENTATION_SLIDES,
  type NodeRingColor,
  type PresentationSlide,
  type SlideIconName,
} from '../constants/presentationSlides';
import { exportPresentationPptx } from '../utils/exportPptx';

interface PresentationPageProps {
  onGoHome: () => void;
  onNotify: (message: string) => void;
}

function SlideIcon({
  name,
  className = 'w-8 h-8 sm:w-11 sm:h-11',
  tint = 'mint',
}: {
  name: SlideIconName;
  className?: string;
  tint?: 'mint' | 'coral' | 'silver';
}) {
  const colorClass =
    tint === 'coral'
      ? 'text-[#F27C6D] drop-shadow-[0_0_10px_rgba(242,124,109,0.5)]'
      : tint === 'mint'
        ? 'text-[#5EEAD4] drop-shadow-[0_0_10px_rgba(94,234,212,0.5)]'
        : 'text-[#CBD5E1]';

  const props = {
    className: `${className} ${colorClass}`,
    strokeWidth: 1.6,
    'aria-hidden': true as const,
  };

  switch (name) {
    case 'code':
      return <Code2 {...props} />;
    case 'database':
      return <Database {...props} />;
    case 'plug':
      return <Plug {...props} />;
    case 'git':
      return <GitBranch {...props} />;
    case 'cloud':
      return <CloudUpload {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'palette':
      return <MonitorPlay {...props} />;
    case 'shield':
      return <ShieldCheck {...props} />;
    case 'image':
      return <ImageIcon {...props} />;
    case 'package':
      return <Package {...props} />;
    case 'lock':
      return <Lock {...props} />;
    case 'upload':
      return <Upload {...props} />;
    case 'settings':
      return <Settings {...props} />;
    case 'user':
      return <User {...props} />;
  }
}

function TimelineRing({ ring }: { ring: NodeRingColor }) {
  if (ring === 'coral') {
    return (
      <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full p-[3px] sm:p-1 bg-[#0B2231] border-[2.5px] sm:border-[3px] border-[#D6EFEF] shadow-[0_0_18px_rgba(94,234,212,0.35)] flex items-center justify-center">
        <div className="w-full h-full rounded-full bg-gradient-to-br from-[#FFB1A2] via-[#F27C6D] to-[#A4483D]" />
      </div>
    );
  }
  if (ring === 'mint') {
    return (
      <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full p-[3px] sm:p-1 bg-[#0B2231] border-[2.5px] sm:border-[3px] border-[#8FF2E1] shadow-[0_0_20px_rgba(94,234,212,0.55)] flex items-center justify-center">
        <div className="w-full h-full rounded-full bg-gradient-to-br from-[#B9FFF3] via-[#56D6C4] to-[#1E6B69]" />
      </div>
    );
  }
  return (
    <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full p-[3px] sm:p-1 bg-[#0B2231] border-[2.5px] sm:border-[3px] border-[#8BA4B4] shadow-[0_0_14px_rgba(148,185,204,0.28)] flex items-center justify-center">
      <div className="w-full h-full rounded-full bg-gradient-to-br from-[#6B8596] via-[#2B485A] to-[#162936]" />
    </div>
  );
}

function SlideCanvas({ slide }: { slide: PresentationSlide }) {
  if (slide.layout === 'hero') {
    return (
      <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#081A27] border border-[#1E4457] shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
        <img
          src={heroIsometricUrl}
          alt="KENAN STORE"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-10 h-full flex flex-col items-center justify-between py-4 sm:py-6 px-4 text-center">
          <h2
            dir="ltr"
            className="font-display text-xl sm:text-3xl lg:text-4xl font-bold tracking-[0.14em] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]"
          >
            {slide.title}
          </h2>
          {slide.subtitle ? (
            <p
              dir="ltr"
              className="text-[11px] sm:text-sm lg:text-base font-semibold text-[#5EEAD4] tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
            >
              {slide.subtitle}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#081A27] border border-[#1E4457] shadow-[0_24px_60px_rgba(0,0,0,0.35)] text-white">
      <img
        src={blueprintBgUrl}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover"
      />

      <div className="relative z-10 h-full px-4 sm:px-10 lg:px-12 py-5 sm:py-9 lg:py-11 flex flex-col justify-between">
        {/* Centered Header */}
        <div className="text-center space-y-1 sm:space-y-2">
          <h2 className="text-xl sm:text-3xl lg:text-[42px] font-bold tracking-tight leading-tight text-white">
            {slide.title}
          </h2>
          {slide.subtitle ? (
            <p className="text-xs sm:text-base lg:text-xl font-semibold text-[#5EEAD4]">
              {slide.subtitle}
            </p>
          ) : null}
        </div>

        {/* Slide Body */}
        {slide.layout === 'roadmap' && slide.timeline ? (
          <div className="my-auto relative">
            {/* Horizontal glowing mint connector line aligned across ring centers */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute right-[10%] left-[10%] top-[64px] lg:top-[76px] h-[3px] bg-gradient-to-l from-[#5EEAD4] via-[#7CF7E4] to-[#5EEAD4] shadow-[0_0_12px_rgba(94,234,212,0.65)]"
            />
            <div className="relative grid grid-cols-5 gap-1 sm:gap-3 items-start">
              {slide.timeline.map((item) => (
                <div
                  key={item.line2}
                  className="flex flex-col items-center text-center gap-2 sm:gap-3.5"
                >
                  <div className="h-8 sm:h-11 lg:h-12 flex items-center justify-center">
                    <SlideIcon
                      name={item.icon}
                      tint="silver"
                      className="w-6 h-6 sm:w-9 sm:h-9 lg:w-11 lg:h-11"
                    />
                  </div>
                  <TimelineRing ring={item.ring} />
                  <div className="text-[10px] sm:text-sm lg:text-lg font-bold leading-snug text-white pt-0.5 sm:pt-1">
                    <span className="block">{item.line1}</span>
                    <span className="block" dir="ltr">
                      {item.line2}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {slide.layout === 'step-cards' && slide.cards ? (
          <>
            <div className="my-auto grid grid-cols-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-2 sm:gap-3">
              {slide.cards.map((card, idx) => {
                const isHighlight = Boolean(card.highlight);
                return (
                  <div key={card.title} className="contents">
                    <div
                      className={`rounded-xl sm:rounded-2xl px-2.5 sm:px-5 py-3.5 sm:py-7 lg:py-8 flex flex-col items-center justify-center text-center gap-2 sm:gap-3.5 bg-[#0F293A]/85 backdrop-blur-sm ${
                        isHighlight
                          ? 'border-[1.5px] sm:border-2 border-[#5EEAD4] shadow-[0_0_24px_rgba(94,234,212,0.22)]'
                          : 'border border-[#2E5C70]'
                      }`}
                    >
                      <SlideIcon
                        name={card.icon}
                        tint={isHighlight ? 'coral' : idx === 0 ? 'mint' : 'silver'}
                        className="w-7 h-7 sm:w-11 sm:h-11 lg:w-12 lg:h-12"
                      />
                      <h3 className="text-xs sm:text-lg lg:text-2xl font-bold text-white leading-tight">
                        {card.title}
                      </h3>
                      <p className="text-[9px] sm:text-xs lg:text-sm text-[#BDD4DF] leading-snug">
                        {card.detail}
                      </p>
                    </div>

                    {idx < slide.cards!.length - 1 ? (
                      <div
                        aria-hidden="true"
                        className="hidden sm:flex items-center justify-center text-[#5EEAD4] drop-shadow-[0_0_8px_rgba(94,234,212,0.65)]"
                      >
                        <ArrowLeft className="w-5 h-5 lg:w-7 lg:h-7" />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {slide.tip ? (
              <div className="flex justify-center">
                <div className="px-4 sm:px-8 py-1.5 sm:py-2 rounded-full border-[1.5px] border-[#F27C6D] bg-[#13212D]/85 shadow-[0_0_16px_rgba(242,124,109,0.22)] text-[10px] sm:text-sm lg:text-base font-bold text-white text-center">
                  {slide.tip}
                </div>
              </div>
            ) : (
              <div className="h-2" />
            )}
          </>
        ) : slide.layout === 'auth-split' && slide.portals ? (
          <>
            <div className="my-auto grid grid-cols-2 gap-3 sm:gap-6 lg:gap-8">
              {slide.portals.map((portal) => {
                const isCoral = portal.accent === 'coral';
                return (
                  <div
                    key={portal.route}
                    className={`rounded-xl sm:rounded-2xl p-3 sm:p-5 lg:p-6 bg-[#0F293A]/88 backdrop-blur-sm space-y-2 sm:space-y-3 border-[1.5px] sm:border-2 ${
                      isCoral
                        ? 'border-[#F27C6D] shadow-[0_0_24px_rgba(242,124,109,0.18)]'
                        : 'border-[#5EEAD4] shadow-[0_0_24px_rgba(94,234,212,0.18)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[9px] sm:text-xs font-semibold">
                      <span className="text-[#BDD4DF]">{portal.badge}</span>
                      <span
                        dir="ltr"
                        className={`font-mono ${isCoral ? 'text-[#F27C6D]' : 'text-[#5EEAD4]'}`}
                      >
                        {portal.route}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                      <SlideIcon
                        name={portal.icon}
                        tint={isCoral ? 'coral' : 'mint'}
                        className="w-5 h-5 sm:w-8 sm:h-8 lg:w-9 lg:h-9 shrink-0"
                      />
                      <h3 className="text-xs sm:text-lg lg:text-xl font-bold text-white">
                        {portal.title}
                      </h3>
                    </div>

                    <div className="space-y-1.5 sm:space-y-2">
                      <div className="h-6 sm:h-8 lg:h-9 rounded-md sm:rounded-lg bg-[#081A27] border border-[#2E5C70] px-2.5 sm:px-3 flex items-center text-[9px] sm:text-xs text-[#7DA1B2]">
                        البريد الإلكتروني
                      </div>
                      <div className="h-6 sm:h-8 lg:h-9 rounded-md sm:rounded-lg bg-[#081A27] border border-[#2E5C70] px-2.5 sm:px-3 flex items-center text-[9px] sm:text-xs text-[#7DA1B2] tracking-widest">
                        ••••••••••
                      </div>
                    </div>

                    <div
                      className={`h-7 sm:h-9 lg:h-10 rounded-md sm:rounded-lg flex items-center justify-center text-[9px] sm:text-xs lg:text-sm font-bold text-white ${
                        isCoral ? 'bg-[#D95D4F]' : 'bg-[#149B8E]'
                      }`}
                    >
                      {portal.buttonLabel}
                    </div>

                    <p className="text-center text-[8px] sm:text-[11px] lg:text-xs text-[#BDD4DF] leading-snug">
                      {portal.note}
                    </p>
                  </div>
                );
              })}
            </div>

            {slide.tip ? (
              <div className="flex justify-center">
                <div className="px-4 sm:px-8 py-1.5 sm:py-2 rounded-full border-[1.5px] border-[#F27C6D] bg-[#13212D]/85 shadow-[0_0_16px_rgba(242,124,109,0.22)] text-[10px] sm:text-sm lg:text-base font-bold text-white text-center">
                  {slide.tip}
                </div>
              </div>
            ) : (
              <div className="h-2" />
            )}
          </>
        ) : (
          <div className="h-2" />
        )}
      </div>
    </div>
  );
}

export function PresentationPage({ onGoHome, onNotify }: PresentationPageProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const total = PRESENTATION_SLIDES.length;
  const activeSlide = PRESENTATION_SLIDES[activeIndex];

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => Math.min(total - 1, prev + 1));
  }, [total]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') goNext();
      else if (event.key === 'ArrowRight') goPrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev]);

  const handleDownloadPptx = async () => {
    setIsExporting(true);
    setExportError(null);
    try {
      await exportPresentationPptx(PRESENTATION_SLIDES);
      onNotify('تم تحميل العرض التقديمي KENAN-STORE-Presentation.pptx');
    } catch {
      setExportError('تعذر إنشاء ملف PowerPoint، يرجى المحاولة مرة أخرى.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--color-border-subtle)]">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            <span>العودة إلى المتجر</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-ink)]">
            العرض التقديمي للمشروع
            <span className="mx-2 text-sm font-normal text-[var(--color-ink-muted)] tabular-nums">
              · {total} شرائح
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowNotes((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer"
          >
            <MessageSquareText className="w-4 h-4" aria-hidden="true" />
            <span>{showNotes ? 'إخفاء الملاحظات' : 'ملاحظات الشريحة'}</span>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={() => void handleDownloadPptx()}
            className="inline-flex items-center gap-2 px-5 py-2 min-h-[42px] rounded-lg bg-[#0E7490] text-white text-sm font-semibold hover:bg-[#0891B2] transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>
              {isExporting ? 'جاري تجهيز الملف...' : 'تحميل PowerPoint (.pptx)'}
            </span>
          </button>
        </div>
      </div>

      {exportError ? (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-red-500/12 border border-red-500/25 text-sm text-red-700 dark:text-red-300"
        >
          {exportError}
        </div>
      ) : null}

      <SlideCanvas slide={activeSlide} />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={activeIndex === 0}
            aria-label="الشريحة السابقة"
            className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
            <span>السابقة</span>
          </button>

          <span className="px-3 text-sm font-semibold text-[var(--color-ink)] tabular-nums">
            {String(activeIndex + 1).padStart(2, '0')} / {total}
          </span>

          <button
            type="button"
            onClick={goNext}
            disabled={activeIndex === total - 1}
            aria-label="الشريحة التالية"
            className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>التالية</span>
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div
          aria-label="الانتقال إلى شريحة محددة"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          {PRESENTATION_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                title={slide.title}
                aria-label={`شريحة ${slide.id}: ${slide.title}`}
                className={`w-8 h-8 rounded-md text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0E7490] text-white'
                    : 'bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {slide.id}
              </button>
            );
          })}
        </div>
      </div>

      {showNotes ? (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-5 space-y-1.5">
          <h2 className="text-xs font-semibold text-[var(--color-accent)]">
            ملاحظات المتحدث (مضمّنة أيضاً داخل ملف PowerPoint)
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
            {activeSlide.speakerNotes}
          </p>
        </div>
      ) : null}
    </section>
  );
}
