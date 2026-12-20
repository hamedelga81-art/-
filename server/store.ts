import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseState, ProductCategorySlug, ProductRecord, StoreSettingsRecord } from './types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'kenan-store.json');

export const CATEGORY_LABELS: Record<ProductCategorySlug, string> = {
  phones: 'الهواتف',
  audio: 'السماعات',
  smartwatches: 'الساعات الذكية',
  accessories: 'الإكسسوارات',
};

function createSeedProducts(): ProductRecord[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'prod-titan-x-pro',
      slug: 'titan-x-pro-smartphone',
      sku: 'KN-PH-01',
      categorySlug: 'phones',
      categoryNameAr: 'الهواتف',
      nameAr: 'هاتف Titan X Pro 5G',
      brand: 'TITAN',
      shortDescriptionAr: 'هيكل تيتانيوم مصقول، ثلاث كاميرات احترافية، وشاشة 120Hz عالية الدقة.',
      descriptionAr:
        'صُمم هاتف Titan X Pro بهيكل خارجي من التيتانيوم المصقول يمنحه توازناً مثالياً بين المتانة وخفة الوزن. يضم نظام تصوير ثلاثي العدسات مع معالجة ضوئية متقدمة للتفاصيل الليلية، وشاشة LTPO OLED سريعة الاستجابة مع بطارية تدوم طوال اليوم.',
      price: 4299,
      currency: 'LYD',
      imageUrl: '/src/assets/images/product_phone_pro_1797676767110.jpg',
      imageAltAr: 'هاتف Titan X Pro 5G بلون التيتانيوم الطبيعي مع ثلاث عدسات خلفية',
      highlightsAr: [
        'هيكل تيتانيوم مقاوم للماء والغبار بمعيار IP68',
        'كاميرا رئيسية 50 ميجابكسل مع عدسة تقريب بصري',
        'شحن سريع سلكي ولاسلكي مغناطيسي',
      ],
      variants: [
        { id: 'v-titan-nat', nameAr: 'تيتانيوم طبيعي', colorHex: '#9C9A94', stockQty: 8 },
        { id: 'v-titan-blk', nameAr: 'رمادي جرافيت', colorHex: '#2B2E34', stockQty: 5 },
        { id: 'v-titan-slv', nameAr: 'فضي مصقول', colorHex: '#D0D4D9', stockQty: 4 },
      ],
      specs: [
        { labelAr: 'الشاشة', valueAr: '6.7 بوصة LTPO OLED · 120Hz' },
        { labelAr: 'السعة التخزينية', valueAr: '256 جيجابايت' },
        { labelAr: 'الذاكرة العشوائية', valueAr: '12 جيجابايت' },
        { labelAr: 'البطارية', valueAr: '4850 مللي أمبير' },
        { labelAr: 'منفذ الشحن', valueAr: 'USB-C 3.2' },
      ],
      inStock: true,
      isVisible: true,
      featured: true,
      sortOrder: 1,
      tagAr: 'إصدار مميز',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-studio-one-anc',
      slug: 'studio-one-anc-headphones',
      sku: 'KN-AU-01',
      categorySlug: 'audio',
      categoryNameAr: 'السماعات',
      nameAr: 'سماعة Studio One ANC',
      brand: 'SONIC LAB',
      shortDescriptionAr: 'سماعة رأس لاسلكية بعزل ضوضاء هجين ووسائد جلدية ناعمة للاستخدام الطويل.',
      descriptionAr:
        'تجمع سماعة Studio One ANC بين الصوت الاستوديوي المتوازن وعزل الضوضاء النشط متعدد الميكروفونات لتركيز كامل أثناء العمل أو السفر. مفاصلها المصنوعة من الألمنيوم المؤكسد تضمن ثباتاً عالياً مع قابلية للطي والتنقل بسهولة.',
      price: 1299,
      currency: 'LYD',
      imageUrl: '/src/assets/images/product_headphones_studio_1797676765983.jpg',
      imageAltAr: 'سماعة رأس لاسلكية Studio One ANC باللون الأسود المطفي',
      highlightsAr: [
        'عزل ضوضاء نشط قابل للتعديل مع وضع الشفافية',
        'بطارية حتى 42 ساعة من التشغيل المتواصل',
        'اتصال متزامن مع جهازين عبر Bluetooth 5.4',
      ],
      variants: [
        { id: 'v-hd-blk', nameAr: 'أسود مطفي', colorHex: '#1F2227', stockQty: 12 },
        { id: 'v-hd-slt', nameAr: 'رمادي صخري', colorHex: '#5A606A', stockQty: 6 },
      ],
      specs: [
        { labelAr: 'مقاس المشغلات', valueAr: '40 مم ديناميكي' },
        { labelAr: 'عمر البطارية', valueAr: '42 ساعة (مع ANC)' },
        { labelAr: 'الوزن', valueAr: '268 جرام' },
        { labelAr: 'الاتصال', valueAr: 'Bluetooth 5.4 · USB-C Audio' },
        { labelAr: 'الشحن السريع', valueAr: '10 دقائق = 5 ساعات' },
      ],
      inStock: true,
      isVisible: true,
      featured: true,
      sortOrder: 2,
      tagAr: 'الأكثر طلباً',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-chronos-ultra',
      slug: 'chronos-ultra-smartwatch',
      sku: 'KN-SW-01',
      categorySlug: 'smartwatches',
      categoryNameAr: 'الساعات الذكية',
      nameAr: 'ساعة Chronos Ultra 45mm',
      brand: 'CHRONOS',
      shortDescriptionAr: 'إطار تيتانيوم وزجاج ياقوتي مع تتبع رياضي دقيق وسوار نسيجي مريح.',
      descriptionAr:
        'ساعة ذكية عملية مصممة لمرافقتك طوال اليوم بواجهة أنيقة واضحة القراءة تحت أشعة الشمس المباشرة. مزودة بمستشعرات دقيقة لنبض القلب والنوم والتمارين الخارجية مع مقاومة عالية للمياه والاحتكاك.',
      price: 1649,
      currency: 'LYD',
      imageUrl: '/src/assets/images/product_smartwatch_ultra_1797676765358.jpg',
      imageAltAr: 'ساعة ذكية Chronos Ultra بإطار تيتانيوم وسوار رمادي منسوج',
      highlightsAr: [
        'زجاج ياقوتي مقاوم للخدش مع إطار تيتانيوم 45 مم',
        'تتبع GPS مزدوج التردد ومراقبة مستمرة لمؤشرات اللياقة',
        'بطارية تدوم حتى 5 أيام في الاستخدام الاعتيادي',
      ],
      variants: [
        { id: 'v-sw-slt', nameAr: 'رمادي نسيجي', colorHex: '#636B75', stockQty: 9 },
        { id: 'v-sw-obs', nameAr: 'أسود معدني', colorHex: '#22252A', stockQty: 7 },
      ],
      specs: [
        { labelAr: 'مقاس الهيكل', valueAr: '45 مم · تيتانيوم' },
        { labelAr: 'الشاشة', valueAr: '1.9 بوصة OLED · 2000 شمعة' },
        { labelAr: 'مقاومة الماء', valueAr: '5ATM (حتى 50 متر)' },
        { labelAr: 'عمر البطارية', valueAr: 'حتى 120 ساعة' },
        { labelAr: 'التوافق', valueAr: 'iOS & Android' },
      ],
      inStock: true,
      isVisible: true,
      featured: true,
      sortOrder: 3,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-pulse-buds-pro',
      slug: 'pulse-buds-pro-earbuds',
      sku: 'KN-AU-02',
      categorySlug: 'audio',
      categoryNameAr: 'السماعات',
      nameAr: 'سماعات Pulse Buds Pro',
      brand: 'SONIC LAB',
      shortDescriptionAr: 'تصميم مدمج بعلبة ألمنيوم مصقولة وصوت نقي للمكالمات والموسيقى اليومية.',
      descriptionAr:
        'سماعات أذن لاسلكية خفيفة الوزن تمنحك نقاءً صوتياً عالياً وملاءمة مريحة لساعات طويلة. تأتي بعلبة شحن معدنية مدمجة تدعم الشحن اللاسلكي Qi وتوفر حتى 30 ساعة من الاستخدام الكلي.',
      price: 749,
      currency: 'LYD',
      imageUrl: '/src/assets/images/product_earbuds_anc_1797676766500.jpg',
      imageAltAr: 'سماعات أذن لاسلكية Pulse Buds Pro داخل علبة شحن فضية مفتوحة',
      highlightsAr: [
        'ثلاثة ميكروفونات لتصفية الضوضاء أثناء المكالمات',
        'علبة شحن من الألمنيوم المؤكسد تدعم USB-C وQi',
        'مقاومة للعرق ورذاذ الماء بمعيار IPX4',
      ],
      variants: [
        { id: 'v-eb-prl', nameAr: 'فضي لؤلؤي', colorHex: '#C8CCD2', stockQty: 15 },
        { id: 'v-eb-grf', nameAr: 'جرافيت', colorHex: '#3A3E46', stockQty: 10 },
      ],
      specs: [
        { labelAr: 'مدة التشغيل (الشحنة)', valueAr: '7.5 ساعات' },
        { labelAr: 'الإجمالي مع العلبة', valueAr: '30 ساعة' },
        { labelAr: 'مقاومة الماء', valueAr: 'IPX4' },
        { labelAr: 'وزن السماعة الواحدة', valueAr: '5.1 جرام' },
        { labelAr: 'ترميز الصوت', valueAr: 'AAC · SBC · LDAC' },
      ],
      inStock: true,
      isVisible: true,
      featured: true,
      sortOrder: 4,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-magdock-hub',
      slug: 'magdock-aluminum-charging-stand',
      sku: 'KN-AC-01',
      categorySlug: 'accessories',
      categoryNameAr: 'الإكسسوارات',
      nameAr: 'منصة شحن MagDock + كابل USB-C',
      brand: 'KENAN LAB',
      shortDescriptionAr: 'حامل شحن مغناطيسي من الألمنيوم المؤكسد مع كابل مضفر فائق التحمل.',
      descriptionAr:
        'نظّم مكتبك بأسلوب هادئ وأنيق مع منصة الشحن المغناطيسية المصنوعة من قطعة واحدة من الألمنيوم الثقيل لمنع الانزلاق. يأتي معها كابل USB-C مضفر بطول 1.5 متر مع رباط تنظيم مدمج.',
      price: 349,
      currency: 'LYD',
      imageUrl: '/src/assets/images/product_charger_hub_1797676769905.jpg',
      imageAltAr: 'منصة شحن لاسلكية مغناطيسية من الألمنيوم الفضي مع كابل USB-C رمادي مضفر',
      highlightsAr: [
        'قاعدة ثقيلة مبطنة تمنع الحركة أثناء رفع الهاتف',
        'شحن مغناطيسي مستقر بقدرة تصل إلى 15 واط',
        'كابل مضفر بطول 1.5 متر مع موصلات معدنية مقواة',
      ],
      variants: [
        { id: 'v-mg-slv', nameAr: 'فضي مؤكسد', colorHex: '#BFC4CB', stockQty: 20 },
        { id: 'v-mg-spc', nameAr: 'رمادي فلكي', colorHex: '#434852', stockQty: 14 },
      ],
      specs: [
        { labelAr: 'قدرة الشحن اللاسلكي', valueAr: 'حتى 15W (Qi2)' },
        { labelAr: 'المادة', valueAr: 'ألمنيوم CNC مؤكسد' },
        { labelAr: 'طول الكابل المرفق', valueAr: '1.5 متر (مضفر)' },
        { labelAr: 'المدخل', valueAr: 'USB-C PD 30W' },
        { labelAr: 'الوزن', valueAr: '380 جرام' },
      ],
      inStock: true,
      isVisible: true,
      featured: true,
      sortOrder: 5,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-kenan-essential-kit',
      slug: 'kenan-essential-device-bundle',
      sku: 'KN-AC-02',
      categorySlug: 'accessories',
      categoryNameAr: 'الإكسسوارات',
      nameAr: 'مجموعة KENAN الأساسية (3 أجهزة)',
      brand: 'KENAN',
      shortDescriptionAr: 'باقة متناغمة تضم هاتف Titan X Pro وسماعة Studio One وساعة Chronos Ultra.',
      descriptionAr:
        'حل متكامل للعمل والتنقل يجمع أبرز ثلاث قطع في متجر KENAN STORE بتصميم لوني موحد وسعر مخفّض مقارنة بالشراء المنفرد. خيار عملي لمن يرغب بتجربة تقنية متناسقة بالكامل.',
      price: 6799,
      currency: 'LYD',
      imageUrl: '/src/assets/images/kenan_hero_collection_1797676765618.jpg',
      imageAltAr: 'مجموعة KENAN الأساسية المكونة من هاتف وسماعة رأس وساعة ذكية',
      highlightsAr: [
        'وفر 448 د.ل مقارنة بسعر القطع منفردة',
        'توافق كامل وتناغم لوني بين جميع الأجهزة',
        'شحن مجاني وتغليف حماية مخصص',
      ],
      variants: [
        { id: 'v-kit-blk', nameAr: 'تيتانيوم / أسود', colorHex: '#2C3036', stockQty: 3 },
        { id: 'v-kit-slt', nameAr: 'فضي / رمادي', colorHex: '#7A818C', stockQty: 2 },
      ],
      specs: [
        { labelAr: 'الهاتف المضمن', valueAr: 'Titan X Pro 5G (256GB)' },
        { labelAr: 'السماعة المضمنة', valueAr: 'Studio One ANC' },
        { labelAr: 'الساعة المضمنة', valueAr: 'Chronos Ultra 45mm' },
        { labelAr: 'الضمان', valueAr: 'ضمان سنتين شامل' },
        { labelAr: 'قيمة التوفير', valueAr: '448 د.ل' },
      ],
      inStock: true,
      isVisible: true,
      featured: true,
      sortOrder: 6,
      tagAr: 'باقة متكاملة',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function createDefaultSettings(): StoreSettingsRecord {
  return {
    storeName: 'KENAN STORE',
    logoUrl: '',
    taglineAr: 'أجهزة يومية بتصميم دقيق وأداء يعتمد عليه',
    contactEmail: 'support@kenanstore.com',
    phone: '+218 91 000 0000',
    addressAr: 'طرابلس، ليبيا',
    freeShippingThreshold: 500,
    standardShippingFee: 20,
    socialLinks: {
      instagram: 'https://instagram.com',
      x: 'https://x.com',
      whatsapp: 'https://wa.me/218910000000',
      snapchat: '',
    },
    updatedAt: new Date().toISOString(),
  };
}

let cachedState: DatabaseState | null = null;

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readDb(): DatabaseState {
  if (cachedState) {
    return cachedState;
  }

  ensureDataDir();

  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as DatabaseState;
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.users)) {
        if (!Array.isArray(parsed.orders)) {
          parsed.orders = [];
        }
        if (!Array.isArray(parsed.carts)) {
          parsed.carts = [];
        }
        cachedState = parsed;
        return cachedState;
      }
    } catch {
      // If file is unreadable or corrupt, rebuild cleanly below.
    }
  }

  const initial: DatabaseState = {
    version: 1,
    nextOrderSeq: 1001,
    users: [],
    products: createSeedProducts(),
    orders: [],
    carts: [],
    settings: createDefaultSettings(),
  };

  writeDb(initial);
  return initial;
}

export function writeDb(nextState: DatabaseState): void {
  ensureDataDir();
  const tempPath = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(nextState, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_FILE);
  cachedState = nextState;
}
