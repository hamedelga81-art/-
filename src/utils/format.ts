import type { CartItem, CartSummary, OrderStatus } from '../types/store';

export const FREE_SHIPPING_THRESHOLD = 500;
export const STANDARD_SHIPPING_FEE = 25;

export function formatPrice(amount: number, currency: 'SAR' = 'SAR'): string {
  const formattedNumber = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);

  return currency === 'SAR' ? `${formattedNumber} ر.س` : `${formattedNumber}`;
}

export function formatOrderDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'قيد الانتظار',
  confirmed: 'تم التأكيد',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي',
};

export const ORDER_STATUS_CLASSES: Record<OrderStatus, string> = {
  pending: 'text-amber-700 dark:text-amber-400',
  confirmed: 'text-blue-700 dark:text-blue-400',
  delivered: 'text-emerald-700 dark:text-emerald-400',
  cancelled: 'text-red-700 dark:text-red-400',
};

export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي');
}

export function calculateCartSummary(
  items: CartItem[],
  freeThreshold = FREE_SHIPPING_THRESHOLD,
  standardFee = STANDARD_SHIPPING_FEE,
): CartSummary {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingFee = itemCount === 0 || subtotal >= freeThreshold ? 0 : standardFee;
  const amountToFreeShipping =
    itemCount === 0 ? freeThreshold : Math.max(0, freeThreshold - subtotal);
  const total = subtotal + shippingFee;

  return {
    itemCount,
    subtotal,
    shippingFee,
    freeShippingThreshold: freeThreshold,
    amountToFreeShipping,
    total,
  };
}
