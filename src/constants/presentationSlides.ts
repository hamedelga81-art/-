export type SlideIconName =
  | 'code'
  | 'database'
  | 'plug'
  | 'git'
  | 'cloud'
  | 'sparkles'
  | 'palette'
  | 'shield'
  | 'image'
  | 'package'
  | 'lock'
  | 'upload'
  | 'settings'
  | 'user';

export type NodeRingColor = 'coral' | 'mint' | 'slate';

export interface AuthPortalItem {
  icon: SlideIconName;
  badge: string;
  route: string;
  title: string;
  buttonLabel: string;
  note: string;
  accent: 'mint' | 'coral';
  hasSignup: boolean;
}

export interface TimelineNodeItem {
  icon: SlideIconName;
  ring: NodeRingColor;
  line1: string;
  line2: string;
}

export interface StepCardItem {
  icon: SlideIconName;
  title: string;
  detail: string;
  highlight?: boolean;
}

export type SlideLayout = 'hero' | 'roadmap' | 'step-cards' | 'auth-split';

export interface PresentationSlide {
  id: number;
  title: string;
  subtitle?: string;
  layout: SlideLayout;
  timeline?: TimelineNodeItem[];
  cards?: StepCardItem[];
  portals?: [AuthPortalItem, AuthPortalItem];
  tip?: string;
  speakerNotes: string;
}

export const PRESENTATION_SLIDES: PresentationSlide[] = [
  {
    id: 1,
    title: 'KENAN STORE',
    subtitle: 'React · TypeScript · Supabase · GitHub · Vercel',
    layout: 'hero',
    speakerNotes:
      'غلاف عرض متجر KENAN STORE: يستعرض في 9 شرائح مختصرة رحلة بناء المتجر، التقنيات المستخدمة، واجهات الدخول، الربط بـ Supabase، الرفع على GitHub، النشر على Vercel، والخلاصة.',
  },
  {
    id: 2,
    title: 'خريطة الطريق',
    subtitle: 'خمس خطوات من الفكرة إلى متجر منشور',
    layout: 'roadmap',
    timeline: [
      { icon: 'code', ring: 'coral', line1: 'بناء الواجهة', line2: 'React + Vite' },
      { icon: 'database', ring: 'mint', line1: 'تجهيز', line2: 'Supabase' },
      { icon: 'plug', ring: 'slate', line1: 'ربط الواجهة', line2: 'بالـ API' },
      { icon: 'git', ring: 'coral', line1: 'رفع الكود', line2: 'إلى GitHub' },
      { icon: 'cloud', ring: 'coral', line1: 'النشر على', line2: 'Vercel' },
    ],
    speakerNotes:
      'ملخص الخطوات الخمس المترابطة لإطلاق المتجر أونلاين: بناء الواجهة، إعداد قاعدة البيانات، ربط الـ API، رفع الكود على GitHub، ثم النشر على Vercel.',
  },
  {
    id: 3,
    title: 'الخطوة 1: بناء واجهة المتجر',
    subtitle: 'تقنيات سريعة وتصميم عربي متجاوب',
    layout: 'step-cards',
    cards: [
      {
        icon: 'sparkles',
        title: 'React 19',
        detail: 'مكونات تفاعلية منظمة',
      },
      {
        icon: 'code',
        title: 'TypeScript',
        detail: 'كود نظيف وأقل أخطاء',
        highlight: true,
      },
      {
        icon: 'palette',
        title: 'Tailwind + Vite',
        detail: 'فاتح وداكن وسرعة فائقة',
      },
    ],
    tip: 'واجهة عربية (RTL) متجاوبة على كل الشاشات',
    speakerNotes:
      'تم استخدام React 19 وTypeScript مع Tailwind CSS v4 وVite لتطوير واجهة عربية سريعة تدعم الوضعين الفاتح والداكن.',
  },
  {
    id: 4,
    title: 'الخطوة 2: تجهيز Supabase',
    subtitle: 'قاعدة البيانات والمصادقة وتخزين الصور',
    layout: 'step-cards',
    cards: [
      {
        icon: 'database',
        title: 'PostgreSQL',
        detail: 'جداول المنتجات والطلبات',
      },
      {
        icon: 'shield',
        title: 'الحماية RLS',
        detail: 'صلاحيات العملاء والإدارة',
        highlight: true,
      },
      {
        icon: 'image',
        title: 'Storage',
        detail: 'حاوية صور المنتجات',
      },
    ],
    tip: 'إنشاء كل الجداول عبر ملف schema.sql مرة واحدة',
    speakerNotes:
      'Supabase يوفر قاعدة بيانات PostgreSQL مع نظام دخول وحاوية تخزين للصور وسياسات Row Level Security لحماية البيانات.',
  },
  {
    id: 5,
    title: 'الخطوة 3: ربط الواجهة بـ Supabase',
    subtitle: 'اتصال مباشر وآمن مع قاعدة البيانات',
    layout: 'step-cards',
    cards: [
      {
        icon: 'package',
        title: 'تثبيت المكتبة',
        detail: '@supabase/supabase-js',
      },
      {
        icon: 'plug',
        title: 'ملف الاتصال',
        detail: 'تهيئة createClient',
        highlight: true,
      },
      {
        icon: 'lock',
        title: 'متغيرات البيئة',
        detail: 'URL و ANON_KEY فقط',
      },
    ],
    tip: 'لا تُوضع أي مفاتيح سرية داخل واجهة المتصفح',
    speakerNotes:
      'يتم ربط الواجهة بـ Supabase عبر مكتبة supabase-js الرسمية باستخدام متغيري URL وANON_KEY فقط دون أي مفاتيح إدارية سرية.',
  },
  {
    id: 6,
    title: 'واجهتا الدخول: المستخدم والأدمن',
    subtitle: 'تصميم منفصل تماماً لرفع الأمان وتنظيم الصلاحيات',
    layout: 'auth-split',
    portals: [
      {
        icon: 'user',
        badge: 'وصول عام',
        route: '#/login',
        title: 'دخول المستخدم',
        buttonLabel: 'تسجيل الدخول / إنشاء حساب',
        note: 'يتابع طلباته وبياناته الشخصية فقط',
        accent: 'mint',
        hasSignup: true,
      },
      {
        icon: 'shield',
        badge: 'مقيّد بالصلاحية',
        route: '#/admin/login',
        title: 'دخول الأدمن',
        buttonLabel: 'دخول لوحة الإدارة',
        note: 'لا يوجد تسجيل عام · فحص دور admin',
        accent: 'coral',
        hasSignup: false,
      },
    ],
    tip: 'بوابتان منفصلتان بالكامل لحماية لوحة التحكم والبيانات',
    speakerNotes:
      'يحتوي المتجر على صفحتي دخول منفصلتين تماماً: الأولى للمستخدمين لإنشاء حساب ومتابعة الطلبات، والثانية للأدمن فقط دون أي خيار لإنشاء حساب مدير عام.',
  },
  {
    id: 7,
    title: 'الخطوة 4: رفع الكود إلى GitHub',
    subtitle: 'تنظيم المشروع وتجهيزه للنشر التلقائي',
    layout: 'step-cards',
    cards: [
      {
        icon: 'git',
        title: 'إنشاء مستودع',
        detail: 'حفظ ملفات المشروع',
      },
      {
        icon: 'shield',
        title: 'ملف .gitignore',
        detail: 'استبعاد .env و node_modules',
        highlight: true,
      },
      {
        icon: 'upload',
        title: 'دفع الكود',
        detail: 'git push origin main',
      },
    ],
    tip: 'كل تعديل جديد يُرفع ويبقى محفوظاً بأمان',
    speakerNotes:
      'بعد استبعاد الملفات الحساسة والمؤقتة عبر .gitignore، يُرفع المشروع إلى مستودع GitHub ليكون جاهزاً للتكامل مع Vercel.',
  },
  {
    id: 8,
    title: 'الخطوة 5: النشر على Vercel',
    subtitle: 'إطلاق المتجر برابط حي سريع وآمن',
    layout: 'step-cards',
    cards: [
      {
        icon: 'git',
        title: 'استيراد GitHub',
        detail: 'اختيار مستودع المتجر',
      },
      {
        icon: 'settings',
        title: 'إضافة المتغيرات',
        detail: 'مفاتيح Supabase البيئية',
        highlight: true,
      },
      {
        icon: 'cloud',
        title: 'الرابط الحي',
        detail: 'بناء Vite و HTTPS دائم',
      },
    ],
    tip: 'KENAN STORE — متجر متكامل يعمل أونلاين',
    speakerNotes:
      'يتم استيراد المستودع في Vercel مع إضافة متغيرات Supabase البيئية ليبدأ البناء التلقائي ويصدر رابط HTTPS دائم للمتجر.',
  },
  {
    id: 9,
    title: 'الخلاصة',
    subtitle: 'متجر إلكتروني متكامل وجاهز للعمل أونلاين',
    layout: 'step-cards',
    cards: [
      {
        icon: 'sparkles',
        title: 'واجهة سريعة',
        detail: 'React 19 · TypeScript · Tailwind',
      },
      {
        icon: 'shield',
        title: 'بيانات وحماية',
        detail: 'Supabase · RLS · بوابتا دخول',
        highlight: true,
      },
      {
        icon: 'cloud',
        title: 'استضافة دائمة',
        detail: 'GitHub · Vercel · HTTPS',
      },
    ],
    tip: 'شكراً لمتابعتكم — KENAN STORE',
    speakerNotes:
      'خلاصة العرض: يجمع متجر KENAN STORE بين واجهة عربية سريعة، وقاعدة بيانات Supabase محمية ببوابتَي دخول منفصلتَين، ونشر تلقائي دائم عبر GitHub وVercel.',
  },
];
