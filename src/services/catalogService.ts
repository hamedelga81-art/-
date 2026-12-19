import { STORE_CATEGORIES } from '../constants/storefront';
import type { Category, Product, ProductFilterQuery } from '../types/store';
import { normalizeArabic } from '../utils/format';

export function getCategories(): Category[] {
  return STORE_CATEGORIES;
}

export function filterAndSortProducts(
  products: Product[],
  query?: Partial<ProductFilterQuery>,
): Product[] {
  const category = query?.category ?? 'all';
  const rawSearch = query?.search ?? '';
  const sort = query?.sort ?? 'featured';
  const normalizedSearch = normalizeArabic(rawSearch);

  let result = products.filter((product) => {
    if (category !== 'all' && product.categorySlug !== category) {
      return false;
    }

    if (!normalizedSearch) {
      return true;
    }

    const haystack = normalizeArabic(
      `${product.nameAr} ${product.brand} ${product.categoryNameAr} ${product.shortDescriptionAr} ${product.sku}`,
    );

    return haystack.includes(normalizedSearch);
  });

  if (sort === 'price_asc') {
    result = [...result].sort((a, b) => a.price - b.price);
  } else if (sort === 'price_desc') {
    result = [...result].sort((a, b) => b.price - a.price);
  } else {
    result = [...result].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  return result;
}

export function getRelatedFromList(
  products: Product[],
  product: Product,
  limit = 3,
): Product[] {
  const sameCategory = products.filter(
    (item) => item.id !== product.id && item.categorySlug === product.categorySlug,
  );
  const others = products.filter(
    (item) => item.id !== product.id && item.categorySlug !== product.categorySlug,
  );
  return [...sameCategory, ...others].slice(0, limit);
}
