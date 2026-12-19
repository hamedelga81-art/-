import type { Category } from '../types/store';

export const HERO_MEDIA = {
  imageUrl: '/src/assets/images/kenan_hero_collection_1797676765618.jpg',
  altAr: 'مجموعة مختارة من منتجات KENAN STORE: هاتف تيتانيوم وسماعة لاسلكية وساعة ذكية',
};

export const STORE_CATEGORIES: Category[] = [
  {
    id: 'cat-all',
    slug: 'all',
    nameAr: 'الكل',
    descriptionAr: 'جميع الأجهزة والإكسسوارات المتاحة',
  },
  {
    id: 'cat-phones',
    slug: 'phones',
    nameAr: 'الهواتف',
    descriptionAr: 'هواتف ذكية بتصميم معدني وأداء رائد',
  },
  {
    id: 'cat-audio',
    slug: 'audio',
    nameAr: 'السماعات',
    descriptionAr: 'سماعات رأس وأذن لاسلكية بعزل ضوضاء متقدم',
  },
  {
    id: 'cat-smartwatches',
    slug: 'smartwatches',
    nameAr: 'الساعات الذكية',
    descriptionAr: 'ساعات متينة لتتبع الأداء اليومي واللياقة',
  },
  {
    id: 'cat-accessories',
    slug: 'accessories',
    nameAr: 'الإكسسوارات',
    descriptionAr: 'منصات شحن مغناطيسية وكابلات مضفرة ومجموعات متكاملة',
  },
];
