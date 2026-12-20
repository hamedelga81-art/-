export type UserRole = 'customer' | 'admin';

export type ProductCategorySlug =
  | 'phones'
  | 'audio'
  | 'smartwatches'
  | 'accessories';

export type OrderStatus = 'pending' | 'confirmed' | 'delivered' | 'cancelled';

export interface StoredUser {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  address: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUser {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  address: string;
  role: UserRole;
  createdAt: string;
}

export interface ProductVariantRecord {
  id: string;
  nameAr: string;
  colorHex: string;
  stockQty: number;
  priceDelta?: number;
}

export interface ProductSpecRecord {
  labelAr: string;
  valueAr: string;
}

export interface ProductRecord {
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
  currency: 'LYD';
  imageUrl: string;
  imageAltAr: string;
  highlightsAr: string[];
  variants: ProductVariantRecord[];
  specs: ProductSpecRecord[];
  inStock: boolean;
  isVisible: boolean;
  featured: boolean;
  sortOrder: number;
  tagAr?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemRecord {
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

export interface OrderRecord {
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
  items: OrderItemRecord[];
  subtotal: number;
  shippingFee: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettingsRecord {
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
  updatedAt: string;
}

export interface CustomerCartItemRecord {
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

export interface CustomerCartRecord {
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: CustomerCartItemRecord[];
  totalItems: number;
  subtotal: number;
  updatedAt: string;
}

export interface DatabaseState {
  version: number;
  nextOrderSeq: number;
  users: StoredUser[];
  products: ProductRecord[];
  orders: OrderRecord[];
  carts: CustomerCartRecord[];
  settings: StoreSettingsRecord;
}
