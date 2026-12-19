import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CartItem, CartSummary, Product, ProductVariant } from '../types/store';
import {
  calculateCartSummary,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from '../utils/format';

const CART_STORAGE_KEY = 'kenan_store_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        typeof entry?.key === 'string' &&
        typeof entry?.productId === 'string' &&
        typeof entry?.quantity === 'number' &&
        entry.quantity > 0,
    );
  } catch {
    return [];
  }
}

export interface UseCartResult {
  items: CartItem[];
  summary: CartSummary;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  updateQuantity: (itemKey: string, nextQuantity: number) => void;
  removeItem: (itemKey: string) => void;
  clearCart: () => void;
  getItemQuantity: (productId: string, variantId?: string) => number;
}

export function useCart(
  freeThreshold = FREE_SHIPPING_THRESHOLD,
  standardFee = STANDARD_SHIPPING_FEE,
): UseCartResult {
  const [items, setItems] = useState<CartItem[]>(() => loadInitialCart());
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  }, [items]);

  const summary = useMemo(
    () => calculateCartSummary(items, freeThreshold, standardFee),
    [items, freeThreshold, standardFee],
  );

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((product: Product, variant?: ProductVariant, quantity = 1) => {
    const selectedVariant = variant ?? product.variants[0];
    if (!selectedVariant) return;

    const unitPrice = product.price + (selectedVariant.priceDelta ?? 0);
    const key = `${product.id}__${selectedVariant.id}`;
    const safeAdd = Math.max(1, Math.floor(quantity));

    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        const nextQty = Math.min(existing.maxStock || 50, existing.quantity + safeAdd);
        return prev.map((item) => (item.key === key ? { ...item, quantity: nextQty } : item));
      }

      return [
        ...prev,
        {
          key,
          productId: product.id,
          productSlug: product.slug,
          variantId: selectedVariant.id,
          variantNameAr: selectedVariant.nameAr,
          variantColorHex: selectedVariant.colorHex,
          nameAr: product.nameAr,
          categoryNameAr: product.categoryNameAr,
          unitPrice,
          quantity: Math.min(Math.max(1, selectedVariant.stockQty || 1), safeAdd),
          maxStock: Math.max(1, selectedVariant.stockQty || 1),
          imageUrl: product.imageUrl,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((itemKey: string, nextQuantity: number) => {
    setItems((prev) => {
      if (nextQuantity <= 0) {
        return prev.filter((item) => item.key !== itemKey);
      }
      return prev.map((item) =>
        item.key === itemKey
          ? { ...item, quantity: Math.min(item.maxStock, Math.floor(nextQuantity)) }
          : item,
      );
    });
  }, []);

  const removeItem = useCallback((itemKey: string) => {
    setItems((prev) => prev.filter((item) => item.key !== itemKey));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getItemQuantity = useCallback(
    (productId: string, variantId?: string) => {
      return items
        .filter((item) =>
          variantId
            ? item.productId === productId && item.variantId === variantId
            : item.productId === productId,
        )
        .reduce((sum, item) => sum + item.quantity, 0);
    },
    [items],
  );

  return {
    items,
    summary,
    isOpen,
    openCart,
    closeCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    getItemQuantity,
  };
}
