import { isSupabaseConfigured } from '../lib/supabaseClient';
import type {
  AdminAuthStatus,
  AdminStats,
  AuthUser,
  CustomerCart,
  Order,
  OrderStatus,
  Product,
  ProductCategorySlug,
  StoreSettings,
} from '../types/store';
import { ApiError } from './apiError';
import { supabaseApi } from './supabaseApi';

export { ApiError };

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string> | undefined) ?? {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new ApiError(data.error || 'تعذر إتمام الطلب، يرجى المحاولة لاحقاً.', response.status);
  }
  return data;
}

/**
 * Unified data adapter:
 * - When VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are configured (including static GitHub Pages builds),
 *   ALL operations run directly against Supabase Auth, PostgreSQL (RLS), and Storage.
 * - Otherwise, seamlessly uses the local Express backend (/api/*) for immediate preview development.
 */
export const api = {
  isSupabaseMode: isSupabaseConfigured,

  // Public
  getSettings: () =>
    isSupabaseConfigured
      ? supabaseApi.getSettings()
      : requestJson<{ settings: StoreSettings }>('/api/settings'),

  getProducts: () =>
    isSupabaseConfigured
      ? supabaseApi.getProducts()
      : requestJson<{ products: Product[] }>('/api/products'),

  getProductBySlug: (slug: string) =>
    isSupabaseConfigured
      ? supabaseApi.getProductBySlug(slug)
      : requestJson<{ product: Product }>(`/api/products/${encodeURIComponent(slug)}`),

  // Customer Auth Portal
  registerCustomer: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
  }) =>
    isSupabaseConfigured
      ? supabaseApi.registerCustomer(payload)
      : requestJson<{ token: string; user: AuthUser }>('/api/auth/customer/register', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  loginCustomer: (payload: { email: string; password: string }) =>
    isSupabaseConfigured
      ? supabaseApi.loginCustomer(payload)
      : requestJson<{ token: string; user: AuthUser }>('/api/auth/customer/login', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  // Admin Auth Portal
  getAdminStatus: () =>
    isSupabaseConfigured
      ? supabaseApi.getAdminStatus()
      : requestJson<AdminAuthStatus>('/api/auth/admin/status'),

  bootstrapAdmin: (payload: { fullName: string; email: string; password: string }) =>
    isSupabaseConfigured
      ? supabaseApi.bootstrapAdmin()
      : requestJson<{ token: string; user: AuthUser }>('/api/auth/admin/bootstrap', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  loginAdmin: (payload: { email: string; password: string }) =>
    isSupabaseConfigured
      ? supabaseApi.loginAdmin(payload)
      : requestJson<{ token: string; user: AuthUser }>('/api/auth/admin/login', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),

  signOut: () => (isSupabaseConfigured ? supabaseApi.signOut() : Promise.resolve()),

  // Account
  getMe: (token: string) =>
    isSupabaseConfigured
      ? supabaseApi.getMe()
      : requestJson<{ user: AuthUser }>('/api/auth/me', {}, token),

  updateMe: (
    token: string,
    payload: { fullName: string; phone: string; address: string },
  ) =>
    isSupabaseConfigured
      ? supabaseApi.updateMe(payload)
      : requestJson<{ user: AuthUser }>(
          '/api/auth/me',
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          },
          token,
        ),

  // Active Customer Cart Sync
  syncCart: (
    token: string,
    items: Array<{ productId: string; variantId: string; quantity: number }>,
  ) =>
    isSupabaseConfigured
      ? Promise.resolve<{ cart: CustomerCart | null }>({ cart: null })
      : requestJson<{ cart: CustomerCart | null }>(
          '/api/cart',
          {
            method: 'PUT',
            body: JSON.stringify({ items }),
          },
          token,
        ),

  clearServerCart: (token: string) =>
    isSupabaseConfigured
      ? Promise.resolve<{ cleared: boolean }>({ cleared: true })
      : requestJson<{ cleared: boolean }>(
          '/api/cart',
          { method: 'DELETE' },
          token,
        ),

  // Orders
  createOrder: (
    payload: {
      customerName: string;
      customerPhone: string;
      shippingAddress: string;
      city: string;
      notes: string;
      items: Array<{ productId: string; variantId: string; quantity: number }>;
    },
    token?: string | null,
  ) =>
    isSupabaseConfigured
      ? supabaseApi.createOrder(payload)
      : requestJson<{ order: Order }>(
          '/api/orders',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
          token,
        ),

  getMyOrders: (token: string) =>
    isSupabaseConfigured
      ? supabaseApi.getMyOrders()
      : requestJson<{ orders: Order[] }>('/api/orders/my', {}, token),

  // Admin Protected
  getAdminStats: (token: string) =>
    isSupabaseConfigured
      ? supabaseApi.getAdminStats()
      : requestJson<{ stats: AdminStats }>('/api/admin/stats', {}, token),

  getAdminProducts: (token: string) =>
    isSupabaseConfigured
      ? supabaseApi.getAdminProducts()
      : requestJson<{ products: Product[] }>('/api/admin/products', {}, token),

  createAdminProduct: (
    token: string,
    payload: {
      nameAr: string;
      brand: string;
      sku: string;
      categorySlug: ProductCategorySlug;
      price: number;
      shortDescriptionAr: string;
      descriptionAr: string;
      imageUrl: string;
      isVisible: boolean;
      stockQty: number;
      variantNameAr: string;
      variantColorHex: string;
      tagAr?: string;
    },
  ) =>
    isSupabaseConfigured
      ? supabaseApi.createAdminProduct(payload)
      : requestJson<{ product: Product }>(
          '/api/admin/products',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
          token,
        ),

  updateAdminProduct: (
    token: string,
    id: string,
    payload: Partial<{
      nameAr: string;
      brand: string;
      sku: string;
      categorySlug: ProductCategorySlug;
      price: number;
      shortDescriptionAr: string;
      descriptionAr: string;
      imageUrl: string;
      isVisible: boolean;
      stockQty: number;
      tagAr: string;
    }>,
  ) =>
    isSupabaseConfigured
      ? supabaseApi.updateAdminProduct(id, payload)
      : requestJson<{ product: Product }>(
          `/api/admin/products/${encodeURIComponent(id)}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          },
          token,
        ),

  deleteAdminProduct: (token: string, id: string) =>
    isSupabaseConfigured
      ? supabaseApi.deleteAdminProduct(id)
      : requestJson<{ deleted: boolean }>(
          `/api/admin/products/${encodeURIComponent(id)}`,
          { method: 'DELETE' },
          token,
        ),

  uploadProductImage: (token: string, dataUrl: string) =>
    isSupabaseConfigured
      ? supabaseApi.uploadProductImage(dataUrl)
      : requestJson<{ url: string }>(
          '/api/admin/upload',
          {
            method: 'POST',
            body: JSON.stringify({ dataUrl }),
          },
          token,
        ),

  getAdminOrders: (token: string) =>
    isSupabaseConfigured
      ? supabaseApi.getAdminOrders()
      : requestJson<{ orders: Order[] }>('/api/admin/orders', {}, token),

  getAdminCarts: (token: string) =>
    isSupabaseConfigured
      ? Promise.resolve<{ carts: CustomerCart[] }>({ carts: [] })
      : requestJson<{ carts: CustomerCart[] }>('/api/admin/carts', {}, token),

  updateOrderStatus: (token: string, orderId: string, status: OrderStatus) =>
    isSupabaseConfigured
      ? supabaseApi.updateOrderStatus(orderId, status)
      : requestJson<{ order: Order }>(
          `/api/admin/orders/${encodeURIComponent(orderId)}/status`,
          {
            method: 'PATCH',
            body: JSON.stringify({ status }),
          },
          token,
        ),

  updateStoreSettings: (token: string, payload: Partial<StoreSettings>) =>
    isSupabaseConfigured
      ? supabaseApi.updateStoreSettings(payload)
      : requestJson<{ settings: StoreSettings }>(
          '/api/admin/settings',
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          },
          token,
        ),
};
