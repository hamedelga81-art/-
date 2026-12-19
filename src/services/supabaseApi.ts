import { supabase } from '../lib/supabaseClient';
import { ApiError } from './apiError';
import type {
  AdminAuthStatus,
  AdminStats,
  AuthUser,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductCategorySlug,
  ProductSpec,
  ProductVariant,
  StoreSettings,
} from '../types/store';

const CATEGORY_LABELS: Record<ProductCategorySlug, string> = {
  phones: 'الهواتف',
  audio: 'السماعات',
  smartwatches: 'الساعات الذكية',
  accessories: 'الإكسسوارات',
};

function getClient() {
  if (!supabase) {
    throw new ApiError('لم يتم ضبط متغيرات Supabase بعد.');
  }
  return supabase;
}

function mapProfile(row: Record<string, unknown>): AuthUser {
  return {
    id: String(row.id ?? ''),
    email: String(row.email ?? ''),
    fullName: String(row.full_name ?? ''),
    phone: String(row.phone ?? ''),
    address: String(row.address ?? ''),
    role: row.role === 'admin' ? 'admin' : 'customer',
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapVariant(row: Record<string, unknown>): ProductVariant {
  return {
    id: String(row.id ?? ''),
    nameAr: String(row.name_ar ?? 'أساسي'),
    colorHex: String(row.color_hex ?? '#2B2E34'),
    stockQty: Number(row.stock_qty ?? 0),
    priceDelta: Number(row.price_delta ?? 0),
  };
}

function mapProduct(row: Record<string, unknown>): Product {
  const categorySlug = (String(row.category_slug ?? 'accessories') as ProductCategorySlug);
  const rawVariants = Array.isArray(row.product_variants)
    ? (row.product_variants as Record<string, unknown>[]).map(mapVariant)
    : [];

  return {
    id: String(row.id ?? ''),
    slug: String(row.slug ?? ''),
    sku: String(row.sku ?? ''),
    categorySlug,
    categoryNameAr: CATEGORY_LABELS[categorySlug] ?? 'الإكسسوارات',
    nameAr: String(row.name_ar ?? ''),
    brand: String(row.brand ?? 'KENAN'),
    shortDescriptionAr: String(row.short_description_ar ?? ''),
    descriptionAr: String(row.description_ar ?? ''),
    price: Number(row.price ?? 0),
    currency: 'SAR',
    imageUrl: String(row.image_url ?? ''),
    imageAltAr: String(row.image_alt_ar ?? row.name_ar ?? ''),
    highlightsAr: Array.isArray(row.highlights_ar) ? row.highlights_ar.map(String) : [],
    variants:
      rawVariants.length > 0
        ? rawVariants
        : [{ id: `default-${row.id}`, nameAr: 'أساسي', colorHex: '#2B2E34', stockQty: 10 }],
    specs: Array.isArray(row.specs) ? (row.specs as ProductSpec[]) : [],
    inStock: Boolean(row.in_stock ?? true),
    isVisible: Boolean(row.is_visible ?? true),
    featured: Boolean(row.featured ?? false),
    sortOrder: Number(row.sort_order ?? 0),
    tagAr: row.tag_ar ? String(row.tag_ar) : undefined,
  };
}

function mapOrder(row: Record<string, unknown>): Order {
  const rawItems = Array.isArray(row.order_items)
    ? (row.order_items as Record<string, unknown>[])
    : [];
  const items: OrderItem[] = rawItems.map((item) => ({
    productId: String(item.product_id ?? ''),
    productSlug: '',
    nameAr: String(item.product_name_ar ?? ''),
    variantId: '',
    variantNameAr: String(item.variant_name_ar ?? ''),
    unitPrice: Number(item.unit_price ?? 0),
    quantity: Number(item.quantity ?? 1),
    lineTotal: Number(item.line_total ?? 0),
    imageUrl: '',
  }));

  return {
    id: String(row.id ?? ''),
    orderNumber: String(row.order_number ?? ''),
    customerId: row.customer_id ? String(row.customer_id) : null,
    customerName: String(row.customer_name ?? ''),
    customerEmail: null,
    customerPhone: String(row.customer_phone ?? ''),
    shippingAddress: String(row.shipping_address ?? ''),
    city: String(row.city ?? ''),
    notes: String(row.notes ?? ''),
    status: (String(row.status ?? 'pending') as OrderStatus),
    paymentMethodLabel: String(
      row.payment_method_label ?? 'الدفع خارج المنصة عند الاتفاق على التوصيل',
    ),
    items,
    subtotal: Number(row.subtotal ?? 0),
    shippingFee: Number(row.shipping_fee ?? 0),
    total: Number(row.total ?? 0),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function mapSettings(row: Record<string, unknown>): StoreSettings {
  const social = (row.social_links as Record<string, unknown> | null) ?? {};
  return {
    storeName: String(row.store_name ?? 'KENAN STORE'),
    logoUrl: String(row.logo_url ?? ''),
    taglineAr: String(row.tagline_ar ?? 'أجهزة يومية بتصميم دقيق وأداء يعتمد عليه'),
    contactEmail: String(row.contact_email ?? ''),
    phone: String(row.phone ?? ''),
    addressAr: String(row.address_ar ?? ''),
    freeShippingThreshold: Number(row.free_shipping_threshold ?? 500),
    standardShippingFee: Number(row.standard_shipping_fee ?? 25),
    socialLinks: {
      instagram: String(social.instagram ?? ''),
      x: String(social.x ?? ''),
      whatsapp: String(social.whatsapp ?? ''),
      snapchat: String(social.snapchat ?? ''),
    },
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function dataUrlToBlob(dataUrl: string): { blob: Blob; ext: string } {
  const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new ApiError('يسمح فقط برفع صور بصيغة JPG أو PNG أو WEBP.');
  }
  const mime = match[1];
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  if (bytes.length > 4 * 1024 * 1024) {
    throw new ApiError('حجم الصورة يجب ألا يتجاوز 4 ميجابايت.');
  }
  return { blob: new Blob([bytes], { type: mime }), ext };
}

function makeSlug(brand: string): string {
  const base = brand
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
  const suffix = Math.random().toString(36).slice(2, 8);
  return base ? `${base}-${suffix}` : `product-${suffix}`;
}

export const supabaseApi = {
  async getSettings(): Promise<{ settings: StoreSettings }> {
    const client = getClient();
    const { data, error } = await client
      .from('store_settings')
      .select('*')
      .eq('id', 1)
      .single();
    if (error) throw new ApiError('تعذر تحميل إعدادات المتجر.');
    return { settings: mapSettings(data as Record<string, unknown>) };
  },

  async getProducts(): Promise<{ products: Product[] }> {
    const client = getClient();
    const { data, error } = await client
      .from('products')
      .select('*, product_variants(*)')
      .eq('is_visible', true)
      .order('sort_order', { ascending: true });
    if (error) throw new ApiError('تعذر تحميل المنتجات.');
    return { products: (data ?? []).map((row) => mapProduct(row as Record<string, unknown>)) };
  },

  async getProductBySlug(slug: string): Promise<{ product: Product }> {
    const client = getClient();
    const { data, error } = await client
      .from('products')
      .select('*, product_variants(*)')
      .eq('slug', slug)
      .eq('is_visible', true)
      .single();
    if (error || !data) throw new ApiError('المنتج غير متوفر.');
    return { product: mapProduct(data as Record<string, unknown>) };
  },

  async registerCustomer(payload: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
  }): Promise<{ token: string; user: AuthUser }> {
    const client = getClient();
    const { data, error } = await client.auth.signUp({
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      options: {
        data: { full_name: payload.fullName.trim(), phone: payload.phone.trim() },
      },
    });
    if (error) throw new ApiError(error.message || 'تعذر إنشاء الحساب.');
    if (!data.session || !data.user) {
      throw new ApiError('تم إنشاء الحساب. يرجى تأكيد البريد الإلكتروني ثم تسجيل الدخول.');
    }

    const { data: profile } = await client
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    return {
      token: data.session.access_token,
      user: profile
        ? mapProfile(profile as Record<string, unknown>)
        : {
            id: data.user.id,
            email: data.user.email ?? payload.email,
            fullName: payload.fullName,
            phone: payload.phone,
            address: '',
            role: 'customer',
            createdAt: new Date().toISOString(),
          },
    };
  },

  async loginCustomer(payload: {
    email: string;
    password: string;
  }): Promise<{ token: string; user: AuthUser }> {
    const client = getClient();
    const { data, error } = await client.auth.signInWithPassword({
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    });
    if (error || !data.session || !data.user) {
      throw new ApiError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
    }

    const { data: profile, error: profileErr } = await client
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();
    if (profileErr || !profile) {
      throw new ApiError('تعذر قراءة بيانات الحساب.');
    }

    const user = mapProfile(profile as Record<string, unknown>);
    if (user.role !== 'customer') {
      await client.auth.signOut();
      throw new ApiError('يرجى تسجيل الدخول من بوابة الإدارة المخصصة.');
    }

    return { token: data.session.access_token, user };
  },

  async getAdminStatus(): Promise<AdminAuthStatus> {
    // In Supabase mode, admins are promoted strictly inside PostgreSQL `profiles`.
    return { configured: true, managedByEnv: true, envEmailHint: null };
  },

  async bootstrapAdmin(): Promise<{ token: string; user: AuthUser }> {
    throw new ApiError('في وضع Supabase يتم تعيين المدير من لوحة SQL Editor مباشرةً.');
  },

  async loginAdmin(payload: {
    email: string;
    password: string;
  }): Promise<{ token: string; user: AuthUser }> {
    const client = getClient();
    const { data, error } = await client.auth.signInWithPassword({
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
    });
    if (error || !data.session || !data.user) {
      throw new ApiError('بيانات دخول الإدارة غير صحيحة.');
    }

    const { data: profile, error: profileErr } = await client
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();
    if (profileErr || !profile) {
      await client.auth.signOut();
      throw new ApiError('تعذر التحقق من صلاحية الحساب.');
    }

    const user = mapProfile(profile as Record<string, unknown>);
    if (user.role !== 'admin') {
      await client.auth.signOut();
      throw new ApiError('ليس لديك صلاحية الدخول إلى لوحة تحكم الإدارة.');
    }

    return { token: data.session.access_token, user };
  },

  async getMe(): Promise<{ user: AuthUser }> {
    const client = getClient();
    const { data: authData } = await client.auth.getUser();
    if (!authData.user) throw new ApiError('غير مسجل الدخول.');

    const { data: profile, error } = await client
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single();
    if (error || !profile) throw new ApiError('الحساب غير موجود.');
    return { user: mapProfile(profile as Record<string, unknown>) };
  },

  async updateMe(payload: {
    fullName: string;
    phone: string;
    address: string;
  }): Promise<{ user: AuthUser }> {
    const client = getClient();
    const { data: authData } = await client.auth.getUser();
    if (!authData.user) throw new ApiError('غير مسجل الدخول.');

    const { data, error } = await client
      .from('profiles')
      .update({
        full_name: payload.fullName.trim(),
        phone: payload.phone.trim(),
        address: payload.address.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', authData.user.id)
      .select('*')
      .single();
    if (error || !data) throw new ApiError('تعذر تحديث بيانات الحساب.');
    return { user: mapProfile(data as Record<string, unknown>) };
  },

  async createOrder(payload: {
    customerName: string;
    customerPhone: string;
    shippingAddress: string;
    city: string;
    notes: string;
    items: Array<{ productId: string; variantId: string; quantity: number }>;
  }): Promise<{ order: Order }> {
    const client = getClient();
    const [{ data: sessionData }, { settings }, { data: dbProducts }] = await Promise.all([
      client.auth.getSession(),
      supabaseApi.getSettings(),
      client.from('products').select('*, product_variants(*)').eq('is_visible', true),
    ]);

    const productRows = (dbProducts ?? []).map((r) => mapProduct(r as Record<string, unknown>));
    const itemsToInsert: Array<{
      product_id: string;
      product_name_ar: string;
      variant_name_ar: string;
      unit_price: number;
      quantity: number;
      line_total: number;
    }> = [];

    for (const reqItem of payload.items) {
      const product = productRows.find((p) => p.id === reqItem.productId);
      if (!product) throw new ApiError('أحد المنتجات في السلة لم يعد متوفراً.');
      const variant = product.variants.find((v) => v.id === reqItem.variantId) ?? product.variants[0];
      const unitPrice = product.price + (variant?.priceDelta ?? 0);
      const qty = Math.max(1, Math.floor(reqItem.quantity));
      itemsToInsert.push({
        product_id: product.id,
        product_name_ar: product.nameAr,
        variant_name_ar: variant?.nameAr ?? 'أساسي',
        unit_price: unitPrice,
        quantity: qty,
        line_total: unitPrice * qty,
      });
    }

    const subtotal = itemsToInsert.reduce((sum, i) => sum + i.line_total, 0);
    const shippingFee =
      subtotal >= settings.freeShippingThreshold ? 0 : settings.standardShippingFee;
    const total = subtotal + shippingFee;
    const orderNumber = `KN-${Math.floor(1000 + Math.random() * 9000)}`;
    const customerId = sessionData.session?.user?.id ?? null;

    const { data: orderRow, error: orderErr } = await client
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_id: customerId,
        customer_name: payload.customerName.trim(),
        customer_phone: payload.customerPhone.trim(),
        shipping_address: payload.shippingAddress.trim(),
        city: payload.city.trim(),
        notes: payload.notes.trim(),
        status: 'pending',
        subtotal,
        shipping_fee: shippingFee,
        total,
      })
      .select('*')
      .single();

    if (orderErr || !orderRow) {
      throw new ApiError('تعذر تسجيل الطلب، تأكد من إعدادات RLS في Supabase.');
    }

    const { error: itemsErr } = await client
      .from('order_items')
      .insert(itemsToInsert.map((item) => ({ ...item, order_id: orderRow.id })));
    if (itemsErr) throw new ApiError('تعذر حفظ تفاصيل منتجات الطلب.');

    const fullOrder = mapOrder({
      ...(orderRow as Record<string, unknown>),
      order_items: itemsToInsert,
    });
    return { order: fullOrder };
  },

  async getMyOrders(): Promise<{ orders: Order[] }> {
    const client = getClient();
    const { data: authData } = await client.auth.getUser();
    if (!authData.user) return { orders: [] };

    const { data, error } = await client
      .from('orders')
      .select('*, order_items(*)')
      .eq('customer_id', authData.user.id)
      .order('created_at', { ascending: false });
    if (error) throw new ApiError('تعذر تحميل طلباتك.');
    return { orders: (data ?? []).map((row) => mapOrder(row as Record<string, unknown>)) };
  },

  async getAdminStats(): Promise<{ stats: AdminStats }> {
    const client = getClient();
    const [{ data: products }, { data: orders }] = await Promise.all([
      client.from('products').select('id, is_visible'),
      client.from('orders').select('id, status, total'),
    ]);

    const pList = products ?? [];
    const oList = orders ?? [];
    const visibleProducts = pList.filter((p) => p.is_visible).length;

    return {
      stats: {
        totalProducts: pList.length,
        visibleProducts,
        hiddenProducts: pList.length - visibleProducts,
        totalOrders: oList.length,
        pendingOrders: oList.filter((o) => o.status === 'pending').length,
        confirmedOrders: oList.filter((o) => o.status === 'confirmed').length,
        deliveredOrders: oList.filter((o) => o.status === 'delivered').length,
        cancelledOrders: oList.filter((o) => o.status === 'cancelled').length,
        totalSales: oList
          .filter((o) => o.status === 'confirmed' || o.status === 'delivered')
          .reduce((sum, o) => sum + Number(o.total ?? 0), 0),
      },
    };
  },

  async getAdminProducts(): Promise<{ products: Product[] }> {
    const client = getClient();
    const { data, error } = await client
      .from('products')
      .select('*, product_variants(*)')
      .order('sort_order', { ascending: true });
    if (error) throw new ApiError('تعذر تحميل المنتجات.');
    return { products: (data ?? []).map((row) => mapProduct(row as Record<string, unknown>)) };
  },

  async createAdminProduct(payload: {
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
  }): Promise<{ product: Product }> {
    const client = getClient();
    const sku = payload.sku.trim().toUpperCase() || `KN-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const { data, error } = await client
      .from('products')
      .insert({
        slug: makeSlug(payload.brand || 'item'),
        sku,
        category_slug: payload.categorySlug,
        name_ar: payload.nameAr.trim(),
        brand: payload.brand.trim() || 'KENAN',
        short_description_ar: payload.shortDescriptionAr.trim() || payload.nameAr.trim(),
        description_ar: payload.descriptionAr.trim() || payload.shortDescriptionAr.trim(),
        price: Math.round(payload.price),
        image_url: payload.imageUrl.trim(),
        image_alt_ar: payload.nameAr.trim(),
        is_visible: payload.isVisible,
        in_stock: payload.stockQty > 0,
        tag_ar: payload.tagAr?.trim() || null,
        highlights_ar: ['ضمان رسمي لمدة سنتين', 'جودة تصنيع عالية'],
        specs: [{ labelAr: 'الضمان', valueAr: 'سنتان' }],
      })
      .select('*')
      .single();

    if (error || !data) throw new ApiError('تعذر إضافة المنتج الجديد.');

    await client.from('product_variants').insert({
      product_id: data.id,
      name_ar: payload.variantNameAr.trim() || 'أساسي',
      color_hex: payload.variantColorHex || '#2B2E34',
      stock_qty: Math.max(0, payload.stockQty),
      price_delta: 0,
    });

    const refreshed = await client
      .from('products')
      .select('*, product_variants(*)')
      .eq('id', data.id)
      .single();

    return {
      product: mapProduct((refreshed.data ?? data) as Record<string, unknown>),
    };
  },

  async updateAdminProduct(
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
  ): Promise<{ product: Product }> {
    const client = getClient();
    const updateBody: Record<string, unknown> = { updated_at: new Date().toISOString() };

    if (payload.nameAr !== undefined) {
      updateBody.name_ar = payload.nameAr.trim();
      updateBody.image_alt_ar = payload.nameAr.trim();
    }
    if (payload.brand !== undefined) updateBody.brand = payload.brand.trim();
    if (payload.sku !== undefined) updateBody.sku = payload.sku.trim().toUpperCase();
    if (payload.categorySlug !== undefined) updateBody.category_slug = payload.categorySlug;
    if (payload.price !== undefined) updateBody.price = Math.round(payload.price);
    if (payload.shortDescriptionAr !== undefined) {
      updateBody.short_description_ar = payload.shortDescriptionAr.trim();
    }
    if (payload.descriptionAr !== undefined) {
      updateBody.description_ar = payload.descriptionAr.trim();
    }
    if (payload.imageUrl !== undefined) updateBody.image_url = payload.imageUrl.trim();
    if (payload.isVisible !== undefined) updateBody.is_visible = payload.isVisible;
    if (payload.tagAr !== undefined) updateBody.tag_ar = payload.tagAr.trim() || null;
    if (payload.stockQty !== undefined) updateBody.in_stock = payload.stockQty > 0;

    const { data, error } = await client
      .from('products')
      .update(updateBody)
      .eq('id', id)
      .select('*, product_variants(*)')
      .single();
    if (error || !data) throw new ApiError('تعذر تعديل المنتج.');

    if (payload.stockQty !== undefined) {
      const variants = (data as { product_variants?: Array<{ id: string }> }).product_variants;
      if (variants && variants[0]) {
        await client
          .from('product_variants')
          .update({ stock_qty: Math.max(0, payload.stockQty) })
          .eq('id', variants[0].id);
      }
    }

    return { product: mapProduct(data as Record<string, unknown>) };
  },

  async deleteAdminProduct(id: string): Promise<{ deleted: boolean }> {
    const client = getClient();
    const { error } = await client.from('products').delete().eq('id', id);
    if (error) throw new ApiError('تعذر حذف المنتج.');
    return { deleted: true };
  },

  async uploadProductImage(dataUrl: string): Promise<{ url: string }> {
    const client = getClient();
    const { blob, ext } = dataUrlToBlob(dataUrl);
    const filePath = `${crypto.randomUUID()}.${ext}`;
    const { error } = await client.storage
      .from('product-images')
      .upload(filePath, blob, { contentType: blob.type, upsert: false });
    if (error) throw new ApiError('تعذر رفع الصورة إلى Supabase Storage.');

    const { data } = client.storage.from('product-images').getPublicUrl(filePath);
    return { url: data.publicUrl };
  },

  async getAdminOrders(): Promise<{ orders: Order[] }> {
    const client = getClient();
    const { data, error } = await client
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });
    if (error) throw new ApiError('تعذر تحميل الطلبات.');
    return { orders: (data ?? []).map((row) => mapOrder(row as Record<string, unknown>)) };
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<{ order: Order }> {
    const client = getClient();
    const { data, error } = await client
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId)
      .select('*, order_items(*)')
      .single();
    if (error || !data) throw new ApiError('تعذر تحديث حالة الطلب.');
    return { order: mapOrder(data as Record<string, unknown>) };
  },

  async updateStoreSettings(
    payload: Partial<StoreSettings>,
  ): Promise<{ settings: StoreSettings }> {
    const client = getClient();
    const updateBody: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (payload.storeName !== undefined) updateBody.store_name = payload.storeName.trim();
    if (payload.logoUrl !== undefined) updateBody.logo_url = payload.logoUrl.trim();
    if (payload.taglineAr !== undefined) updateBody.tagline_ar = payload.taglineAr.trim();
    if (payload.contactEmail !== undefined) updateBody.contact_email = payload.contactEmail.trim();
    if (payload.phone !== undefined) updateBody.phone = payload.phone.trim();
    if (payload.addressAr !== undefined) updateBody.address_ar = payload.addressAr.trim();
    if (payload.socialLinks !== undefined) updateBody.social_links = payload.socialLinks;

    const { data, error } = await client
      .from('store_settings')
      .update(updateBody)
      .eq('id', 1)
      .select('*')
      .single();
    if (error || !data) throw new ApiError('تعذر حفظ إعدادات المتجر.');
    return { settings: mapSettings(data as Record<string, unknown>) };
  },

  async signOut(): Promise<void> {
    if (!supabase) return;
    await supabase.auth.signOut();
  },
};
