import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router, type Request, type Response } from 'express';
import {
  createSessionToken,
  hashPassword,
  requireAdmin,
  requireAuth,
  sanitizeUrl,
  toPublicUser,
  verifyPassword,
  type AuthedRequest,
} from './security.ts';
import { CATEGORY_LABELS, readDb, writeDb } from './store.ts';
import type {
  CustomerCartItemRecord,
  CustomerCartRecord,
  OrderItemRecord,
  OrderRecord,
  OrderStatus,
  ProductCategorySlug,
  ProductRecord,
  StoredUser,
} from './types.ts';

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB

const VALID_CATEGORIES = new Set<ProductCategorySlug>([
  'phones',
  'audio',
  'smartwatches',
  'accessories',
]);

const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'pending',
  'confirmed',
  'delivered',
  'cancelled',
]);

function normalizeEmail(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function createSlug(input: string): string {
  const ascii = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  const suffix = crypto.randomBytes(3).toString('hex');
  return ascii ? `${ascii}-${suffix}` : `product-${suffix}`;
}

function detectImageExtension(buffer: Buffer, mimeType: string): string | null {
  // Check magic bytes so renamed non-image files are rejected.
  if (
    mimeType === 'image/jpeg' &&
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return '.jpg';
  }
  if (
    mimeType === 'image/png' &&
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return '.png';
  }
  if (
    mimeType === 'image/webp' &&
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

function getEnvAdminCredentials(): { email: string; password: string } | null {
  const password = process.env.ADMIN_INITIAL_PASSWORD?.trim() ?? '';
  if (!password) return null;
  const email = (process.env.ADMIN_EMAIL?.trim() || 'admin@kenanstore.com').toLowerCase();
  return { email, password };
}

export function createApiRouter(): Router {
  const router = Router();

  // ---------------- Public Store Endpoints ----------------

  router.get('/settings', (_req: Request, res: Response) => {
    const db = readDb();
    res.json({ settings: db.settings });
  });

  router.get('/products', (_req: Request, res: Response) => {
    const db = readDb();
    const visibleProducts = db.products
      .filter((product) => product.isVisible)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    res.json({ products: visibleProducts });
  });

  router.get('/products/:slug', (req: Request, res: Response) => {
    const db = readDb();
    const product = db.products.find(
      (item) => item.slug === req.params.slug && item.isVisible,
    );
    if (!product) {
      res.status(404).json({ error: 'المنتج غير متوفر.' });
      return;
    }
    res.json({ product });
  });

  // ---------------- Customer Auth Portal Endpoints ----------------

  router.post('/auth/customer/register', (req: Request, res: Response) => {
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'يرجى إدخال اسم صحيح.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'يرجى إدخال بريد إلكتروني صحيح.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.' });
      return;
    }

    const db = readDb();
    const exists = db.users.some((user) => user.email === email);
    if (exists) {
      res.status(409).json({ error: 'هذا البريد الإلكتروني مسجل مسبقاً.' });
      return;
    }

    const now = new Date().toISOString();
    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      email,
      fullName,
      phone: phone.slice(0, 30),
      address: '',
      role: 'customer', // Strictly server-enforced: public signup can never assign admin.
      passwordHash: hashPassword(password),
      createdAt: now,
      updatedAt: now,
    };

    db.users.push(newUser);
    writeDb(db);

    const token = createSessionToken(newUser);
    res.status(201).json({ token, user: toPublicUser(newUser) });
  });

  router.post('/auth/customer/login', (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' });
      return;
    }

    const db = readDb();
    const user = db.users.find((item) => item.email === email && item.role === 'customer');
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
      return;
    }

    const token = createSessionToken(user);
    res.json({ token, user: toPublicUser(user) });
  });

  // ---------------- Admin Auth Portal Endpoints (Separate) ----------------

  router.get('/auth/admin/status', (_req: Request, res: Response) => {
    const envAdmin = getEnvAdminCredentials();
    const db = readDb();
    const hasStoredAdmin = db.users.some((user) => user.role === 'admin');
    res.json({
      configured: Boolean(envAdmin) || hasStoredAdmin,
      managedByEnv: Boolean(envAdmin),
      envEmailHint: envAdmin ? envAdmin.email : null,
    });
  });

  // One-time bootstrap endpoint locked permanently once an admin exists or env secret is set.
  router.post('/auth/admin/bootstrap', (req: Request, res: Response) => {
    if (getEnvAdminCredentials()) {
      res.status(403).json({ error: 'تم إعداد حساب المدير عبر متغيرات البيئة.' });
      return;
    }

    const db = readDb();
    if (db.users.some((user) => user.role === 'admin')) {
      res.status(403).json({ error: 'تم إعداد حساب المدير مسبقاً.' });
      return;
    }

    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'يرجى إدخال اسم المدير.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'يرجى إدخال بريد إلكتروني صحيح.' });
      return;
    }
    if (password.length < 10) {
      res.status(400).json({ error: 'يجب أن تتكون كلمة مرور المدير من 10 أحرف على الأقل.' });
      return;
    }
    if (db.users.some((user) => user.email === email)) {
      res.status(409).json({ error: 'هذا البريد مستخدم لحساب عميل، يرجى استخدام بريد خاص بالإدارة.' });
      return;
    }

    const now = new Date().toISOString();
    const adminUser: StoredUser = {
      id: crypto.randomUUID(),
      email,
      fullName,
      phone: '',
      address: '',
      role: 'admin',
      passwordHash: hashPassword(password),
      createdAt: now,
      updatedAt: now,
    };

    db.users.push(adminUser);
    writeDb(db);

    const token = createSessionToken(adminUser);
    res.status(201).json({ token, user: toPublicUser(adminUser) });
  });

  router.post('/auth/admin/login', (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' });
      return;
    }

    const db = readDb();
    const envAdmin = getEnvAdminCredentials();

    // If ADMIN_INITIAL_PASSWORD is set in env, it always takes precedence for that admin email.
    if (envAdmin && email === envAdmin.email) {
      if (password !== envAdmin.password) {
        res.status(401).json({ error: 'بيانات دخول الإدارة غير صحيحة.' });
        return;
      }

      let adminRecord = db.users.find((u) => u.email === envAdmin.email && u.role === 'admin');
      const now = new Date().toISOString();
      if (!adminRecord) {
        adminRecord = {
          id: crypto.randomUUID(),
          email: envAdmin.email,
          fullName: 'مدير المتجر',
          phone: '',
          address: '',
          role: 'admin',
          passwordHash: hashPassword(envAdmin.password),
          createdAt: now,
          updatedAt: now,
        };
        db.users.push(adminRecord);
        writeDb(db);
      }

      const token = createSessionToken(adminRecord);
      res.json({ token, user: toPublicUser(adminRecord) });
      return;
    }

    const matched = db.users.find((item) => item.email === email);
    if (!matched || !verifyPassword(password, matched.passwordHash)) {
      res.status(401).json({ error: 'بيانات دخول الإدارة غير صحيحة.' });
      return;
    }

    // Explicitly block non-admin accounts trying to sign in via the admin portal.
    if (matched.role !== 'admin') {
      res.status(403).json({ error: 'ليس لديك صلاحية الدخول إلى لوحة تحكم الإدارة.' });
      return;
    }

    const token = createSessionToken(matched);
    res.json({ token, user: toPublicUser(matched) });
  });

  // ---------------- Authenticated Account Endpoints ----------------

  router.get('/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = readDb();
    const user = db.users.find((item) => item.id === req.auth!.sub);
    if (!user) {
      res.status(401).json({ error: 'الحساب غير موجود.' });
      return;
    }
    res.json({ user: toPublicUser(user) });
  });

  router.patch('/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const address = typeof req.body?.address === 'string' ? req.body.address.trim() : '';

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'يرجى إدخال اسم صحيح.' });
      return;
    }

    const db = readDb();
    const user = db.users.find((item) => item.id === req.auth!.sub);
    if (!user) {
      res.status(404).json({ error: 'الحساب غير موجود.' });
      return;
    }

    user.fullName = fullName;
    user.phone = phone.slice(0, 30);
    user.address = address.slice(0, 240);
    user.updatedAt = new Date().toISOString();
    writeDb(db);

    res.json({ user: toPublicUser(user) });
  });

  // ---------------- Active Customer Cart Sync ----------------

  router.put('/cart', requireAuth, (req: AuthedRequest, res: Response) => {
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : null;
    if (!rawItems || rawItems.length > 30) {
      res.status(400).json({ error: 'بيانات السلة غير صالحة.' });
      return;
    }

    const db = readDb();
    if (!Array.isArray(db.carts)) {
      db.carts = [];
    }

    const user = db.users.find((u) => u.id === req.auth!.sub);
    if (!user) {
      res.status(401).json({ error: 'الحساب غير موجود.' });
      return;
    }

    const verifiedItems: CustomerCartItemRecord[] = [];
    for (const raw of rawItems) {
      const productId = typeof raw?.productId === 'string' ? raw.productId : '';
      const variantId = typeof raw?.variantId === 'string' ? raw.variantId : '';
      const qty = Number(raw?.quantity);

      if (!Number.isInteger(qty) || qty < 1 || qty > 50) continue;

      const product = db.products.find((p) => p.id === productId && p.isVisible);
      if (!product) continue;

      const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
      if (!variant) continue;

      const unitPrice = product.price + (variant.priceDelta ?? 0);
      verifiedItems.push({
        productId: product.id,
        productSlug: product.slug,
        nameAr: product.nameAr,
        variantId: variant.id,
        variantNameAr: variant.nameAr,
        variantColorHex: variant.colorHex,
        unitPrice,
        quantity: qty,
        lineTotal: unitPrice * qty,
        imageUrl: product.imageUrl,
      });
    }

    const existingIdx = db.carts.findIndex((c) => c.customerId === user.id);

    if (verifiedItems.length === 0) {
      if (existingIdx !== -1) {
        db.carts.splice(existingIdx, 1);
        writeDb(db);
      }
      res.json({ cart: null });
      return;
    }

    const totalItems = verifiedItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = verifiedItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const cartRecord: CustomerCartRecord = {
      customerId: user.id,
      customerName: user.fullName,
      customerEmail: user.email,
      customerPhone: user.phone,
      items: verifiedItems,
      totalItems,
      subtotal,
      updatedAt: new Date().toISOString(),
    };

    if (existingIdx !== -1) {
      db.carts[existingIdx] = cartRecord;
    } else {
      db.carts.unshift(cartRecord);
    }

    writeDb(db);
    res.json({ cart: cartRecord });
  });

  router.delete('/cart', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = readDb();
    if (!Array.isArray(db.carts)) {
      db.carts = [];
    }
    const existingIdx = db.carts.findIndex((c) => c.customerId === req.auth!.sub);
    if (existingIdx !== -1) {
      db.carts.splice(existingIdx, 1);
      writeDb(db);
    }
    res.json({ cleared: true });
  });

  // ---------------- Orders (Customer + Guest Checkout) ----------------

  router.post('/orders', (req: AuthedRequest, res: Response) => {
    const customerName =
      typeof req.body?.customerName === 'string' ? req.body.customerName.trim() : '';
    const customerPhone =
      typeof req.body?.customerPhone === 'string' ? req.body.customerPhone.trim() : '';
    const shippingAddress =
      typeof req.body?.shippingAddress === 'string' ? req.body.shippingAddress.trim() : '';
    const city = typeof req.body?.city === 'string' ? req.body.city.trim() : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 400) : '';
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (customerName.length < 2 || customerName.length > 100) {
      res.status(400).json({ error: 'يرجى إدخال اسم العميل.' });
      return;
    }
    if (customerPhone.length < 7 || customerPhone.length > 25) {
      res.status(400).json({ error: 'يرجى إدخال رقم هاتف صحيح للتواصل.' });
      return;
    }
    if (shippingAddress.length < 5 || shippingAddress.length > 300) {
      res.status(400).json({ error: 'يرجى إدخال عنوان التوصيل بالتفصيل.' });
      return;
    }
    if (rawItems.length === 0 || rawItems.length > 30) {
      res.status(400).json({ error: 'سلة المشتريات فارغة.' });
      return;
    }

    const db = readDb();

    // Optional bearer auth: if signed in, associate order to authenticated user id.
    let customerId: string | null = null;
    let customerEmail: string | null = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      requireAuth(req, res, () => {
        customerId = req.auth?.sub ?? null;
        customerEmail = req.auth?.email ?? null;
      });
      if (res.headersSent) return;
    }

    // Recompute prices strictly from authoritative server product records.
    const verifiedItems: OrderItemRecord[] = [];
    for (const raw of rawItems) {
      const productId = typeof raw?.productId === 'string' ? raw.productId : '';
      const variantId = typeof raw?.variantId === 'string' ? raw.variantId : '';
      const qty = Number(raw?.quantity);

      if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
        res.status(400).json({ error: 'كمية أحد المنتجات غير صالحة.' });
        return;
      }

      const product = db.products.find((p) => p.id === productId && p.isVisible);
      if (!product) {
        res.status(400).json({ error: 'أحد المنتجات في سلتك لم يعد متوفراً.' });
        return;
      }

      const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
      if (!variant) {
        res.status(400).json({ error: 'الخيار المحدد لأحد المنتجات غير صالح.' });
        return;
      }

      const unitPrice = product.price + (variant.priceDelta ?? 0);
      verifiedItems.push({
        productId: product.id,
        productSlug: product.slug,
        nameAr: product.nameAr,
        variantId: variant.id,
        variantNameAr: variant.nameAr,
        unitPrice,
        quantity: qty,
        lineTotal: unitPrice * qty,
        imageUrl: product.imageUrl,
      });
    }

    const subtotal = verifiedItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const shippingFee =
      subtotal >= db.settings.freeShippingThreshold ? 0 : db.settings.standardShippingFee;
    const total = subtotal + shippingFee;

    const orderNumber = `KN-${db.nextOrderSeq}`;
    db.nextOrderSeq += 1;

    const now = new Date().toISOString();
    const order: OrderRecord = {
      id: crypto.randomUUID(),
      orderNumber,
      customerId,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city: city.slice(0, 60),
      notes,
      status: 'pending',
      paymentMethodLabel: 'الدفع خارج المنصة عند الاتفاق على التوصيل',
      items: verifiedItems,
      subtotal,
      shippingFee,
      total,
      createdAt: now,
      updatedAt: now,
    };

    db.orders.unshift(order);
    if (Array.isArray(db.carts)) {
      db.carts = db.carts.filter((c) => c.customerId !== customerId);
    }
    writeDb(db);

    res.status(201).json({ order });
  });

  // Strict ownership check: customer sees strictly their own orders.
  router.get('/orders/my', requireAuth, (req: AuthedRequest, res: Response) => {
    const db = readDb();
    const myOrders = db.orders.filter((order) => order.customerId === req.auth!.sub);
    res.json({ orders: myOrders });
  });

  // ---------------- Admin Dashboard Protected Routes ----------------

  router.get('/admin/stats', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const db = readDb();
    const totalProducts = db.products.length;
    const visibleProducts = db.products.filter((p) => p.isVisible).length;
    const hiddenProducts = totalProducts - visibleProducts;
    const totalOrders = db.orders.length;
    const pendingOrders = db.orders.filter((o) => o.status === 'pending').length;
    const confirmedOrders = db.orders.filter((o) => o.status === 'confirmed').length;
    const deliveredOrders = db.orders.filter((o) => o.status === 'delivered').length;
    const cancelledOrders = db.orders.filter((o) => o.status === 'cancelled').length;
    const totalSales = db.orders
      .filter((o) => o.status === 'confirmed' || o.status === 'delivered')
      .reduce((sum, order) => sum + order.total, 0);

    res.json({
      stats: {
        totalProducts,
        visibleProducts,
        hiddenProducts,
        totalOrders,
        pendingOrders,
        confirmedOrders,
        deliveredOrders,
        cancelledOrders,
        totalSales,
        activeCarts: Array.isArray(db.carts) ? db.carts.length : 0,
      },
    });
  });

  router.get('/admin/products', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const db = readDb();
    const products = [...db.products].sort((a, b) => a.sortOrder - b.sortOrder);
    res.json({ products });
  });

  router.post('/admin/products', requireAdmin, (req: AuthedRequest, res: Response) => {
    const nameAr = typeof req.body?.nameAr === 'string' ? req.body.nameAr.trim() : '';
    const brand = typeof req.body?.brand === 'string' ? req.body.brand.trim() : 'KENAN';
    const sku = typeof req.body?.sku === 'string' ? req.body.sku.trim().toUpperCase() : '';
    const categorySlug = req.body?.categorySlug as ProductCategorySlug;
    const price = Number(req.body?.price);
    const shortDescriptionAr =
      typeof req.body?.shortDescriptionAr === 'string'
        ? req.body.shortDescriptionAr.trim()
        : '';
    const descriptionAr =
      typeof req.body?.descriptionAr === 'string' ? req.body.descriptionAr.trim() : '';
    const imageUrl = sanitizeUrl(typeof req.body?.imageUrl === 'string' ? req.body.imageUrl : '');
    const isVisible = req.body?.isVisible !== false;
    const stockQty = Math.max(0, Math.min(999, Math.floor(Number(req.body?.stockQty ?? 10))));
    const variantNameAr =
      typeof req.body?.variantNameAr === 'string' && req.body.variantNameAr.trim()
        ? req.body.variantNameAr.trim()
        : 'أساسي';
    const variantColorHex =
      typeof req.body?.variantColorHex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(req.body.variantColorHex)
        ? req.body.variantColorHex
        : '#2B2E34';
    const tagAr = typeof req.body?.tagAr === 'string' ? req.body.tagAr.trim() : '';

    if (nameAr.length < 2 || nameAr.length > 120) {
      res.status(400).json({ error: 'يرجى إدخال اسم المنتج.' });
      return;
    }
    if (!VALID_CATEGORIES.has(categorySlug)) {
      res.status(400).json({ error: 'التصنيف غير صالح.' });
      return;
    }
    if (!Number.isFinite(price) || price <= 0 || price > 1000000) {
      res.status(400).json({ error: 'يرجى إدخال سعر صحيح أكبر من صفر.' });
      return;
    }

    const db = readDb();
    const now = new Date().toISOString();
    const product: ProductRecord = {
      id: crypto.randomUUID(),
      slug: createSlug(brand || 'item'),
      sku: sku || `KN-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      categorySlug,
      categoryNameAr: CATEGORY_LABELS[categorySlug],
      nameAr,
      brand: brand || 'KENAN',
      shortDescriptionAr: shortDescriptionAr || nameAr,
      descriptionAr: descriptionAr || shortDescriptionAr || nameAr,
      price: Math.round(price),
      currency: 'LYD',
      imageUrl: imageUrl || '/src/assets/images/product_charger_hub_1797676769905.jpg',
      imageAltAr: nameAr,
      highlightsAr: Array.isArray(req.body?.highlightsAr)
        ? req.body.highlightsAr
            .map((h: unknown) => (typeof h === 'string' ? h.trim() : ''))
            .filter(Boolean)
            .slice(0, 8)
        : ['ضمان رسمي لمدة سنتين', 'جودة تصنيع عالية'],
      variants: [
        {
          id: `v-${crypto.randomBytes(4).toString('hex')}`,
          nameAr: variantNameAr,
          colorHex: variantColorHex,
          stockQty,
        },
      ],
      specs: Array.isArray(req.body?.specs)
        ? req.body.specs
            .filter(
              (s: unknown): s is { labelAr: string; valueAr: string } =>
                typeof s === 'object' &&
                s !== null &&
                typeof (s as { labelAr?: unknown }).labelAr === 'string' &&
                typeof (s as { valueAr?: unknown }).valueAr === 'string',
            )
            .slice(0, 12)
        : [{ labelAr: 'الضمان', valueAr: 'سنتان' }],
      inStock: stockQty > 0,
      isVisible,
      featured: false,
      sortOrder: db.products.length + 1,
      tagAr: tagAr || undefined,
      createdAt: now,
      updatedAt: now,
    };

    db.products.push(product);
    writeDb(db);
    res.status(201).json({ product });
  });

  router.patch('/admin/products/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const db = readDb();
    const product = db.products.find((item) => item.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'المنتج غير موجود.' });
      return;
    }

    if (typeof req.body?.nameAr === 'string' && req.body.nameAr.trim().length >= 2) {
      product.nameAr = req.body.nameAr.trim().slice(0, 120);
      product.imageAltAr = product.nameAr;
    }
    if (typeof req.body?.brand === 'string' && req.body.brand.trim()) {
      product.brand = req.body.brand.trim().slice(0, 60);
    }
    if (typeof req.body?.sku === 'string' && req.body.sku.trim()) {
      product.sku = req.body.sku.trim().toUpperCase().slice(0, 30);
    }
    if (req.body?.categorySlug && VALID_CATEGORIES.has(req.body.categorySlug)) {
      const cat = req.body.categorySlug as ProductCategorySlug;
      product.categorySlug = cat;
      product.categoryNameAr = CATEGORY_LABELS[cat];
    }
    if (req.body?.price !== undefined) {
      const nextPrice = Number(req.body.price);
      if (!Number.isFinite(nextPrice) || nextPrice <= 0 || nextPrice > 1000000) {
        res.status(400).json({ error: 'السعر غير صالح.' });
        return;
      }
      product.price = Math.round(nextPrice);
    }
    if (typeof req.body?.shortDescriptionAr === 'string') {
      product.shortDescriptionAr = req.body.shortDescriptionAr.trim().slice(0, 260);
    }
    if (typeof req.body?.descriptionAr === 'string') {
      product.descriptionAr = req.body.descriptionAr.trim().slice(0, 1200);
    }
    if (typeof req.body?.imageUrl === 'string') {
      const safe = sanitizeUrl(req.body.imageUrl);
      if (safe) {
        product.imageUrl = safe;
      }
    }
    if (typeof req.body?.isVisible === 'boolean') {
      product.isVisible = req.body.isVisible;
    }
    if (typeof req.body?.tagAr === 'string') {
      product.tagAr = req.body.tagAr.trim().slice(0, 40) || undefined;
    }
    if (req.body?.stockQty !== undefined && product.variants[0]) {
      const stockQty = Math.max(0, Math.min(999, Math.floor(Number(req.body.stockQty))));
      product.variants[0].stockQty = stockQty;
      product.inStock = product.variants.some((v) => v.stockQty > 0);
    }

    product.updatedAt = new Date().toISOString();
    writeDb(db);
    res.json({ product });
  });

  router.delete('/admin/products/:id', requireAdmin, (req: AuthedRequest, res: Response) => {
    const db = readDb();
    const index = db.products.findIndex((item) => item.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'المنتج غير موجود.' });
      return;
    }
    db.products.splice(index, 1);
    writeDb(db);
    res.json({ deleted: true });
  });

  router.post('/admin/upload', requireAdmin, (req: AuthedRequest, res: Response) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ error: 'يسمح فقط برفع صور بصيغة JPG أو PNG أو WEBP.' });
      return;
    }

    const mimeType = match[1];
    const base64Payload = match[2];
    const buffer = Buffer.from(base64Payload, 'base64');

    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'حجم الصورة يجب أن لا يتجاوز 4 ميجابايت.' });
      return;
    }

    const ext = detectImageExtension(buffer, mimeType);
    if (!ext) {
      res.status(400).json({ error: 'محتوى الملف لا يطابق صيغة صورة صالحة.' });
      return;
    }

    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }

    const fileName = `${crypto.randomUUID()}${ext}`;
    const resolvedPath = path.resolve(UPLOADS_DIR, fileName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'مسار غير صالح.' });
      return;
    }

    fs.writeFileSync(resolvedPath, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  router.get('/admin/orders', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const db = readDb();
    res.json({ orders: db.orders });
  });

  router.get('/admin/carts', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const db = readDb();
    const carts = Array.isArray(db.carts)
      ? [...db.carts].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      : [];
    res.json({ carts });
  });

  router.patch('/admin/orders/:id/status', requireAdmin, (req: AuthedRequest, res: Response) => {
    const status = req.body?.status as OrderStatus;
    if (!VALID_ORDER_STATUSES.has(status)) {
      res.status(400).json({ error: 'حالة الطلب غير صالحة.' });
      return;
    }

    const db = readDb();
    const order = db.orders.find((item) => item.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'الطلب غير موجود.' });
      return;
    }

    order.status = status;
    order.updatedAt = new Date().toISOString();
    writeDb(db);
    res.json({ order });
  });

  router.patch('/admin/settings', requireAdmin, (req: AuthedRequest, res: Response) => {
    const db = readDb();
    const current = db.settings;

    if (typeof req.body?.storeName === 'string' && req.body.storeName.trim().length >= 2) {
      current.storeName = req.body.storeName.trim().slice(0, 60);
    }
    if (typeof req.body?.logoUrl === 'string') {
      current.logoUrl = sanitizeUrl(req.body.logoUrl);
    }
    if (typeof req.body?.taglineAr === 'string') {
      current.taglineAr = req.body.taglineAr.trim().slice(0, 140);
    }
    if (typeof req.body?.contactEmail === 'string') {
      const email = req.body.contactEmail.trim();
      if (!email || isValidEmail(email)) {
        current.contactEmail = email;
      }
    }
    if (typeof req.body?.phone === 'string') {
      current.phone = req.body.phone.trim().slice(0, 40);
    }
    if (typeof req.body?.addressAr === 'string') {
      current.addressAr = req.body.addressAr.trim().slice(0, 160);
    }
    if (req.body?.socialLinks && typeof req.body.socialLinks === 'object') {
      const links = req.body.socialLinks as Record<string, unknown>;
      current.socialLinks = {
        instagram: typeof links.instagram === 'string' ? sanitizeUrl(links.instagram) : current.socialLinks.instagram,
        x: typeof links.x === 'string' ? sanitizeUrl(links.x) : current.socialLinks.x,
        whatsapp: typeof links.whatsapp === 'string' ? sanitizeUrl(links.whatsapp) : current.socialLinks.whatsapp,
        snapchat: typeof links.snapchat === 'string' ? sanitizeUrl(links.snapchat) : current.socialLinks.snapchat,
      };
    }

    current.updatedAt = new Date().toISOString();
    writeDb(db);
    res.json({ settings: current });
  });

  return router;
}
