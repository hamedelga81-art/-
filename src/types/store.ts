export type UserRole = 'customer' | 'admin';

export type ThemeMode = 'light' | 'dark' | 'system';

export type CategorySlug =
  | 'all'
  | 'phones'
  | 'audio'
  | 'smartwatches'
  | 'accessories';

export type ProductCategorySlug = Exclude<CategorySlug, 'all'>;

export type SortOption = 'featured' | 'price_asc' | 'price_desc';

export type OrderStatus = 'pending' | 'confirmed' | 'delivered' | 'cancelled';

export interface Category {
  id: string;
  slug: CategorySlug;
  nameAr: string;
  descriptionAr: string;
}

export interface ProductVariant {
  id: string;
  nameAr: string;
  colorHex: string;
  stockQty: number;
  priceDelta?: number;
}

export interface ProductSpec {
  labelAr: string;
  valueAr: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  categorySlug: ProductCategorySlug;
  categoryNameAr: string;
  nameAr: string;
  brand: string;
  shortDescriptionAr: string;
  descriptionAr: string;
  price: number;
  currency: 'SAR';
  imageUrl: string;
  imageAltAr: string;
  highlightsAr: string[];
  variants: ProductVariant[];
  specs: ProductSpec[];
  inStock: boolean;
  isVisible?: boolean;
  featured: boolean;
  sortOrder: number;
  tagAr?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  productSlug: string;
  variantId: string;
  variantNameAr: string;
  variantColorHex: string;
  nameAr: string;
  categoryNameAr: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
  imageUrl: string;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
  total: number;
}

export interface ProductFilterQuery {
  category: CategorySlug;
  search: string;
  sort: SortOption;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  address: string;
  role: UserRole;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  productSlug: string;
  nameAr: string;
  variantId: string;
  variantNameAr: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string | null;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  notes: string;
  status: OrderStatus;
  paymentMethodLabel: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettings {
  storeName: string;
  logoUrl: string;
  taglineAr: string;
  contactEmail: string;
  phone: string;
  addressAr: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  socialLinks: {
    instagram: string;
    x: string;
    whatsapp: string;
    snapchat: string;
  };
  updatedAt?: string;
}

export interface CustomerCartItem {
  productId: string;
  productSlug: string;
  nameAr: string;
  variantId: string;
  variantNameAr: string;
  variantColorHex: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  imageUrl: string;
}

export interface CustomerCart {
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: CustomerCartItem[];
  totalItems: number;
  subtotal: number;
  updatedAt: string;
}

export interface AdminStats {
  totalProducts: number;
  visibleProducts: number;
  hiddenProducts: number;
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  totalSales: number;
  activeCarts?: number;
}

export interface AdminAuthStatus {
  configured: boolean;
  managedByEnv: boolean;
  envEmailHint: string | null;
}
