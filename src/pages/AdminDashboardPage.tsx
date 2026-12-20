import { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { api, ApiError } from '../services/api';
import type {
  AdminStats,
  AuthUser,
  CustomerCart,
  Order,
  OrderStatus,
  Product,
  ProductCategorySlug,
  StoreSettings,
} from '../types/store';
import {
  formatOrderDate,
  formatPrice,
  ORDER_STATUS_CLASSES,
  ORDER_STATUS_LABELS,
} from '../utils/format';
import { ProductImage } from '../components/ProductImage';

interface AdminDashboardPageProps {
  authToken: string | null;
  currentUser: AuthUser | null;
  storeSettings: StoreSettings;
  onSettingsUpdated: (settings: StoreSettings) => void;
  onCatalogChanged: () => void;
  onLogout: () => void;
  onGoAdminLogin: () => void;
  onGoHome: () => void;
}

type AdminTab = 'products' | 'carts' | 'orders' | 'settings';

interface ProductFormState {
  id: string | null;
  nameAr: string;
  brand: string;
  sku: string;
  categorySlug: ProductCategorySlug;
  price: string;
  stockQty: string;
  variantNameAr: string;
  variantColorHex: string;
  shortDescriptionAr: string;
  descriptionAr: string;
  tagAr: string;
  imageUrl: string;
  isVisible: boolean;
}

const EMPTY_FORM: ProductFormState = {
  id: null,
  nameAr: '',
  brand: 'KENAN',
  sku: '',
  categorySlug: 'phones',
  price: '',
  stockQty: '10',
  variantNameAr: 'أساسي',
  variantColorHex: '#2B2E34',
  shortDescriptionAr: '',
  descriptionAr: '',
  tagAr: '',
  imageUrl: '/src/assets/images/product_phone_pro_1797676767110.jpg',
  isVisible: true,
};

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('تعذر قراءة الملف.'));
    reader.readAsDataURL(file);
  });
}

export function AdminDashboardPage({
  authToken,
  currentUser,
  storeSettings,
  onSettingsUpdated,
  onCatalogChanged,
  onLogout,
  onGoAdminLogin,
  onGoHome,
}: AdminDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [carts, setCarts] = useState<CustomerCart[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Products editor
  const [showProductForm, setShowProductForm] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Orders viewer
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Settings form
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(storeSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const isAuthorizedAdmin = Boolean(authToken && currentUser && currentUser.role === 'admin');

  useEffect(() => {
    setSettingsForm(storeSettings);
  }, [storeSettings]);

  const loadDashboardData = useCallback(async (silent = false) => {
    if (!authToken || !isAuthorizedAdmin) {
      setLoading(false);
      return;
    }

    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
      setError(null);
    }
    try {
      const [statsRes, productsRes, ordersRes, cartsRes] = await Promise.all([
        api.getAdminStats(authToken),
        api.getAdminProducts(authToken),
        api.getAdminOrders(authToken),
        api.getAdminCarts(authToken),
      ]);
      setStats(statsRes.stats);
      setProducts(productsRes.products);
      setOrders(ordersRes.orders);
      setCarts(cartsRes.carts);
    } catch (err) {
      if (!silent) {
        setError(
          err instanceof ApiError
            ? err.message
            : 'تعذر تحميل بيانات لوحة الإدارة.',
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [authToken, isAuthorizedAdmin]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  // Periodically refresh carts and orders so customer selections appear live for Admin.
  useEffect(() => {
    if (!authToken || !isAuthorizedAdmin) return;
    const interval = window.setInterval(() => {
      void loadDashboardData(true);
    }, 8000);
    return () => window.clearInterval(interval);
  }, [authToken, isAuthorizedAdmin, loadDashboardData]);

  // Strict client guard (server also enforces requireAdmin on every /api/admin/* route).
  if (!isAuthorizedAdmin) {
    return (
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-md mx-auto bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-8 text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-full bg-red-500/12 text-red-600 dark:text-red-400 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-[var(--color-ink)]">
              دخول غير مصرح به
            </h1>
            <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
              لوحة تحكم الإدارة مخصصة للمديرين فقط. لا يُسمح لحسابات العملاء أو الزوار بالوصول
              إليها.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onGoAdminLogin}
              className="px-5 py-2.5 rounded-lg bg-[#0F1115] dark:bg-[var(--color-accent)] text-white text-sm font-semibold hover:bg-[#1D4ED8] cursor-pointer"
            >
              بوابة دخول الإدارة
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="px-4 py-2.5 rounded-lg border border-[var(--color-border-subtle)] text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
            >
              العودة للمتجر
            </button>
          </div>
        </div>
      </section>
    );
  }

  const showNotice = (msg: string) => {
    setNotice(msg);
    setError(null);
    window.setTimeout(() => setNotice((prev) => (prev === msg ? null : prev)), 3000);
  };

  const openCreateForm = () => {
    setForm(EMPTY_FORM);
    setShowProductForm(true);
  };

  const openEditForm = (product: Product) => {
    const firstVar = product.variants[0];
    setForm({
      id: product.id,
      nameAr: product.nameAr,
      brand: product.brand,
      sku: product.sku,
      categorySlug: product.categorySlug,
      price: String(product.price),
      stockQty: String(firstVar?.stockQty ?? 0),
      variantNameAr: firstVar?.nameAr ?? 'أساسي',
      variantColorHex: firstVar?.colorHex ?? '#2B2E34',
      shortDescriptionAr: product.shortDescriptionAr,
      descriptionAr: product.descriptionAr,
      tagAr: product.tagAr ?? '',
      imageUrl: product.imageUrl,
      isVisible: product.isVisible !== false,
    });
    setShowProductForm(true);
  };

  const handleImageFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    target: 'product' | 'logo',
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !authToken) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('حجم الصورة يجب ألا يتجاوز 4 ميجابايت.');
      return;
    }

    if (target === 'product') setUploadingImage(true);
    else setUploadingLogo(true);
    setError(null);

    try {
      const dataUrl = await fileToDataUrl(file);
      const uploaded = await api.uploadProductImage(authToken, dataUrl);
      if (target === 'product') {
        setForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
      } else {
        setSettingsForm((prev) => ({ ...prev, logoUrl: uploaded.url }));
      }
      showNotice('تم رفع الصورة بنجاح.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'تعذر رفع الصورة.');
    } finally {
      if (target === 'product') setUploadingImage(false);
      else setUploadingLogo(false);
    }
  };

  const handleSaveProduct = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!authToken) return;

    setSavingProduct(true);
    setError(null);
    try {
      if (form.id) {
        await api.updateAdminProduct(authToken, form.id, {
          nameAr: form.nameAr,
          brand: form.brand,
          sku: form.sku,
          categorySlug: form.categorySlug,
          price: Number(form.price),
          stockQty: Number(form.stockQty),
          shortDescriptionAr: form.shortDescriptionAr,
          descriptionAr: form.descriptionAr,
          tagAr: form.tagAr,
          imageUrl: form.imageUrl,
          isVisible: form.isVisible,
        });
        showNotice('تم تحديث بيانات المنتج بنجاح.');
      } else {
        await api.createAdminProduct(authToken, {
          nameAr: form.nameAr,
          brand: form.brand,
          sku: form.sku,
          categorySlug: form.categorySlug,
          price: Number(form.price),
          stockQty: Number(form.stockQty),
          variantNameAr: form.variantNameAr,
          variantColorHex: form.variantColorHex,
          shortDescriptionAr: form.shortDescriptionAr,
          descriptionAr: form.descriptionAr,
          tagAr: form.tagAr,
          imageUrl: form.imageUrl,
          isVisible: form.isVisible,
        });
        showNotice('تمت إضافة المنتج الجديد إلى المتجر.');
      }

      setShowProductForm(false);
      setForm(EMPTY_FORM);
      await loadDashboardData();
      onCatalogChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'تعذر حفظ المنتج.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleVisibility = async (product: Product) => {
    if (!authToken) return;
    try {
      const nextVisible = product.isVisible === false;
      await api.updateAdminProduct(authToken, product.id, { isVisible: nextVisible });
      showNotice(nextVisible ? 'تم إظهار المنتج في المتجر.' : 'تم إخفاء المنتج عن العملاء.');
      await loadDashboardData();
      onCatalogChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'تعذر تغيير حالة الظهور.');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!authToken) return;
    try {
      await api.deleteAdminProduct(authToken, productId);
      setPendingDeleteId(null);
      showNotice('تم حذف المنتج.');
      await loadDashboardData();
      onCatalogChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'تعذر حذف المنتج.');
    }
  };

  const handleOrderStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    if (!authToken) return;
    try {
      const res = await api.updateOrderStatus(authToken, orderId, nextStatus);
      setOrders((prev) => prev.map((order) => (order.id === orderId ? res.order : order)));
      const statsRes = await api.getAdminStats(authToken);
      setStats(statsRes.stats);
      showNotice('تم تحديث حالة الطلب بنجاح.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'تعذر تحديث حالة الطلب.');
    }
  };

  const handleSaveSettings = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!authToken) return;
    setSavingSettings(true);
    setError(null);
    try {
      const res = await api.updateStoreSettings(authToken, settingsForm);
      onSettingsUpdated(res.settings);
      showNotice('تم حفظ إعدادات المتجر.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'تعذر حفظ الإعدادات.');
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredOrders =
    orderFilter === 'all' ? orders : orders.filter((o) => o.status === orderFilter);
  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[var(--color-border-subtle)]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
            لوحة تحكم الإدارة
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            <span>{currentUser?.fullName}</span>
            <span className="mx-2 text-[var(--color-border-subtle)]">·</span>
            <span dir="ltr">{currentUser?.email}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void loadDashboardData(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[var(--color-border-subtle)] text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>تحديث</span>
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="px-4 py-2 min-h-[40px] rounded-lg border border-[var(--color-border-subtle)] text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] transition-colors cursor-pointer"
          >
            عرض المتجر
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg border border-[var(--color-border-subtle)] text-sm font-medium text-[var(--color-ink)] hover:text-red-500 hover:border-red-500/40 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* Feedback Messages */}
      {notice ? (
        <div
          role="status"
          className="p-3.5 rounded-lg bg-emerald-500/12 border border-emerald-500/25 text-sm text-emerald-700 dark:text-emerald-300"
        >
          {notice}
        </div>
      ) : null}
      {error ? (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-red-500/12 border border-red-500/25 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      ) : null}

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-5 space-y-1">
          <span className="text-xs text-[var(--color-ink-muted)]">عدد المنتجات</span>
          <p className="text-2xl font-bold text-[var(--color-ink)] tabular-nums">
            {stats?.totalProducts ?? 0}
          </p>
          <span className="block text-[11px] text-[var(--color-ink-subtle)] tabular-nums">
            ظاهر: {stats?.visibleProducts ?? 0} · مخفي: {stats?.hiddenProducts ?? 0}
          </span>
        </div>

        <div className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-5 space-y-1">
          <span className="text-xs text-[var(--color-ink-muted)]">الطلبات والسلات</span>
          <p className="text-2xl font-bold text-[var(--color-ink)] tabular-nums">
            {stats?.totalOrders ?? 0}
          </p>
          <span className="block text-[11px] text-[var(--color-ink-subtle)] tabular-nums">
            انتظار: {stats?.pendingOrders ?? 0} · سلات نشطة: {carts.length}
          </span>
        </div>

        <div className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-5 space-y-1">
          <span className="text-xs text-[var(--color-ink-muted)]">طلبات تم توصيلها</span>
          <p className="text-2xl font-bold text-[var(--color-ink)] tabular-nums">
            {stats?.deliveredOrders ?? 0}
          </p>
          <span className="block text-[11px] text-[var(--color-ink-subtle)] tabular-nums">
            مؤكدة: {stats?.confirmedOrders ?? 0} · ملغية: {stats?.cancelledOrders ?? 0}
          </span>
        </div>

        <div className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-5 space-y-1">
          <span className="text-xs text-[var(--color-ink-muted)]">إجمالي المبيعات</span>
          <p className="text-2xl font-bold text-[var(--color-accent)] tabular-nums">
            {formatPrice(stats?.totalSales ?? 0)}
          </p>
          <span className="block text-[11px] text-[var(--color-ink-subtle)]">
            المؤكدة والمسلّمة
          </span>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <div
        role="tablist"
        aria-label="أقسام الإدارة"
        className="inline-flex items-center gap-1 p-1 bg-[var(--color-surface-muted)] rounded-lg overflow-x-auto max-w-full"
      >
        {(
          [
            { id: 'products', label: `المنتجات (${products.length})` },
            { id: 'carts', label: `سلات العملاء (${carts.length})` },
            { id: 'orders', label: `الطلبات (${orders.length})` },
            { id: 'settings', label: 'إعدادات المتجر' },
          ] as Array<{ id: AdminTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-[var(--color-ink-muted)]">
          جاري تحميل البيانات...
        </div>
      ) : null}

      {/* ---------------- TAB 1: PRODUCTS ---------------- */}
      {!loading && activeTab === 'products' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-[var(--color-ink)]">إدارة المنتجات</h2>
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>إضافة منتج جديد</span>
            </button>
          </div>

          {/* Product Form Panel */}
          {showProductForm ? (
            <form
              onSubmit={handleSaveProduct}
              className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[var(--color-ink)]">
                  {form.id ? 'تعديل المنتج' : 'إضافة منتج جديد'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="p-1.5 rounded-lg text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
                  aria-label="إغلاق النموذج"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
                    اسم المنتج
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nameAr}
                    onChange={(event) => setForm((p) => ({ ...p, nameAr: event.target.value }))}
                    placeholder="مثال: سماعة لاسلكية Studio Two"
                    className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
                    التصنيف
                  </label>
                  <select
                    value={form.categorySlug}
                    onChange={(event) =>
                      setForm((p) => ({
                        ...p,
                        categorySlug: event.target.value as ProductCategorySlug,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
                  >
                    <option value="phones">الهواتف</option>
                    <option value="audio">السماعات</option>
                    <option value="smartwatches">الساعات الذكية</option>
                    <option value="accessories">الإكسسوارات</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
                    السعر (ر.س)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.price}
                    onChange={(event) => setForm((p) => ({ ...p, price: event.target.value }))}
                    className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] tabular-nums focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
                    الكمية المتاحة
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.stockQty}
                    onChange={(event) => setForm((p) => ({ ...p, stockQty: event.target.value }))}
                    className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] tabular-nums focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
                    رمز SKU (اختياري)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.sku}
                    onChange={(event) => setForm((p) => ({ ...p, sku: event.target.value }))}
                    placeholder="KN-NEW-01"
                    className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] text-right"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
                    وصف مختصر
                  </label>
                  <input
                    type="text"
                    value={form.shortDescriptionAr}
                    onChange={(event) =>
                      setForm((p) => ({ ...p, shortDescriptionAr: event.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
                    وسم بسيط (اختياري)
                  </label>
                  <input
                    type="text"
                    value={form.tagAr}
                    onChange={(event) => setForm((p) => ({ ...p, tagAr: event.target.value }))}
                    placeholder="مثال: جديد"
                    className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
                  الوصف الكامل
                </label>
                <textarea
                  rows={2}
                  value={form.descriptionAr}
                  onChange={(event) =>
                    setForm((p) => ({ ...p, descriptionAr: event.target.value }))
                  }
                  className="w-full p-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>

              {/* Image Upload */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-2 border-t border-[var(--color-border-subtle)]">
                <div className="md:col-span-2">
                  <div className="w-full aspect-[4/3] rounded-lg bg-[var(--color-studio)] overflow-hidden border border-[var(--color-border-subtle)]">
                    <ProductImage src={form.imageUrl} alt="معاينة الصورة" />
                  </div>
                </div>
                <div className="md:col-span-10 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-accent)] transition-colors cursor-pointer">
                      <Upload className="w-4 h-4" aria-hidden="true" />
                      <span>{uploadingImage ? 'جاري الرفع...' : 'رفع صورة من جهازك'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        disabled={uploadingImage}
                        onChange={(event) => void handleImageFileUpload(event, 'product')}
                      />
                    </label>
                    <span className="text-xs text-[var(--color-ink-subtle)]">
                      JPG / PNG / WEBP · حتى 4 ميجابايت
                    </span>
                  </div>
                  <input
                    type="text"
                    dir="ltr"
                    value={form.imageUrl}
                    onChange={(event) => setForm((p) => ({ ...p, imageUrl: event.target.value }))}
                    placeholder="أو أدخل رابط الصورة مباشرة"
                    className="w-full h-9 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] text-right"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[var(--color-border-subtle)]">
                <label className="inline-flex items-center gap-2 text-sm text-[var(--color-ink)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isVisible}
                    onChange={(event) =>
                      setForm((p) => ({ ...p, isVisible: event.target.checked }))
                    }
                    className="w-4 h-4 accent-[#1D4ED8]"
                  />
                  <span>إظهار المنتج للعملاء في المتجر</span>
                </label>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="px-4 py-2 rounded-lg border border-[var(--color-border-subtle)] text-sm font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="px-5 py-2 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] disabled:opacity-60 cursor-pointer"
                  >
                    {savingProduct ? 'جاري الحفظ...' : form.id ? 'حفظ التعديلات' : 'إضافة المنتج'}
                  </button>
                </div>
              </div>
            </form>
          ) : null}

          {/* Products Table */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead className="bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] text-xs">
                <tr>
                  <th className="text-right font-medium px-4 py-3">المنتج</th>
                  <th className="text-right font-medium px-4 py-3">التصنيف</th>
                  <th className="text-right font-medium px-4 py-3">السعر</th>
                  <th className="text-right font-medium px-4 py-3">الظهور</th>
                  <th className="text-left font-medium px-4 py-3">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-subtle)]">
                {products.map((product) => {
                  const visible = product.isVisible !== false;
                  return (
                    <tr key={product.id} className="hover:bg-[var(--color-canvas)]/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-[var(--color-studio)] overflow-hidden shrink-0">
                            <ProductImage src={product.imageUrl} alt={product.nameAr} />
                          </div>
                          <div>
                            <p className="font-semibold text-[var(--color-ink)]">
                              {product.nameAr}
                            </p>
                            <span dir="ltr" className="font-mono text-[11px] text-[var(--color-ink-subtle)]">
                              {product.sku}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                        {product.categoryNameAr}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[var(--color-ink)] tabular-nums">
                        {formatPrice(product.price)}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => void handleToggleVisibility(product)}
                          className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer hover:underline ${
                            visible
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-[var(--color-ink-subtle)]'
                          }`}
                        >
                          {visible ? (
                            <>
                              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>ظاهر</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>مخفي</span>
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(product)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--color-border-subtle)] text-xs font-medium text-[var(--color-ink)] hover:border-[var(--color-accent)] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>تعديل</span>
                          </button>

                          {pendingDeleteId === product.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleDeleteProduct(product.id)}
                                className="px-2.5 py-1.5 rounded-md bg-red-600 text-white text-xs font-medium hover:bg-red-700 cursor-pointer"
                              >
                                تأكيد
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(null)}
                                className="px-2 py-1.5 text-xs text-[var(--color-ink-muted)] cursor-pointer"
                              >
                                إلغاء
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(product.id)}
                              aria-label={`حذف ${product.nameAr}`}
                              className="p-1.5 rounded-md text-[var(--color-ink-subtle)] hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* ---------------- TAB 2: ACTIVE CUSTOMER CARTS ---------------- */}
      {!loading && activeTab === 'carts' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[var(--color-ink)]">
                سلات العملاء النشطة
              </h2>
              <p className="text-xs text-[var(--color-ink-muted)] mt-0.5">
                تعرض المنتجات التي اختارها العملاء المسجلون في سلالهم لحظياً قبل إتمام الطلب.
              </p>
            </div>
            <span className="text-xs text-[var(--color-ink-subtle)] tabular-nums">
              {carts.length === 0
                ? 'لا توجد سلات نشطة'
                : `${carts.length} ${carts.length === 1 ? 'سلة نشطة' : 'سلات نشطة'}`}
            </span>
          </div>

          {carts.length === 0 ? (
            <div className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl py-16 px-6 text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[var(--color-surface-muted)] flex items-center justify-center text-[var(--color-ink-muted)]">
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium text-[var(--color-ink)]">
                لا توجد سلات عملاء نشطة حالياً
              </p>
              <p className="text-xs text-[var(--color-ink-muted)] max-w-sm">
                بمجرد أن يسجّل أي عميل الدخول ويضيف منتجاً إلى السلة، ستظهر اختياراته هنا مباشرة.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {carts.map((cartItem) => (
                <article
                  key={cartItem.customerId}
                  className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-5 flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--color-border-subtle)]">
                    <div className="space-y-0.5 min-w-0">
                      <h3 className="text-base font-semibold text-[var(--color-ink)] truncate">
                        {cartItem.customerName}
                      </h3>
                      <p className="text-xs text-[var(--color-ink-muted)] truncate">
                        <span dir="ltr">{cartItem.customerEmail}</span>
                        {cartItem.customerPhone ? (
                          <>
                            <span className="mx-1.5 text-[var(--color-border-subtle)]" aria-hidden="true">·</span>
                            <span dir="ltr">{cartItem.customerPhone}</span>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <span className="text-[11px] text-[var(--color-ink-subtle)] whitespace-nowrap shrink-0">
                      {formatOrderDate(cartItem.updatedAt)}
                    </span>
                  </div>

                  <ul className="divide-y divide-[var(--color-border-subtle)]">
                    {cartItem.items.map((item) => (
                      <li
                        key={`${cartItem.customerId}-${item.productId}-${item.variantId}`}
                        className="py-3 first:pt-0 last:pb-0 flex items-center gap-3"
                      >
                        <div className="w-12 h-12 rounded-lg bg-[var(--color-studio)] overflow-hidden shrink-0">
                          <ProductImage
                            src={item.imageUrl}
                            alt={item.nameAr}
                            fallbackLabel={item.nameAr}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[var(--color-ink)] truncate">
                            {item.nameAr}
                          </p>
                          <p className="text-xs text-[var(--color-ink-muted)] flex items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                              style={{ backgroundColor: item.variantColorHex }}
                            />
                            <span className="truncate">{item.variantNameAr}</span>
                            <span className="text-[var(--color-border-subtle)]" aria-hidden="true">·</span>
                            <span className="tabular-nums">× {item.quantity}</span>
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-[var(--color-ink)] tabular-nums whitespace-nowrap shrink-0">
                          {formatPrice(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-3 border-t border-[var(--color-border-subtle)] flex items-center justify-between text-sm">
                    <span className="text-[var(--color-ink-muted)] tabular-nums">
                      إجمالي السلة ({cartItem.totalItems}{' '}
                      {cartItem.totalItems === 1 ? 'قطعة' : 'قطع'})
                    </span>
                    <span className="text-base font-bold text-[var(--color-accent)] tabular-nums">
                      {formatPrice(cartItem.subtotal)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* ---------------- TAB 3: ORDERS ---------------- */}
      {!loading && activeTab === 'orders' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-[var(--color-ink)]">طلبات العملاء</h2>

            <div className="flex items-center gap-1 p-1 bg-[var(--color-surface-muted)] rounded-lg overflow-x-auto">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'pending', label: 'قيد الانتظار' },
                  { id: 'confirmed', label: 'تم التأكيد' },
                  { id: 'delivered', label: 'تم التوصيل' },
                  { id: 'cancelled', label: 'ملغي' },
                ] as Array<{ id: 'all' | OrderStatus; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setOrderFilter(item.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer ${
                    orderFilter === item.id
                      ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl py-14 px-6 text-center text-sm text-[var(--color-ink-muted)]">
              لا توجد طلبات مطابقة للتصفية الحالية.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div
                className={`${selectedOrder ? 'lg:col-span-7' : 'lg:col-span-12'} bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl overflow-x-auto`}
              >
                <table className="w-full text-sm min-w-[600px]">
                  <thead className="bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] text-xs">
                    <tr>
                      <th className="text-right font-medium px-4 py-3">رقم الطلب</th>
                      <th className="text-right font-medium px-4 py-3">العميل</th>
                      <th className="text-right font-medium px-4 py-3">الإجمالي</th>
                      <th className="text-right font-medium px-4 py-3">الحالة</th>
                      <th className="text-left font-medium px-4 py-3">التفاصيل</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border-subtle)]">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-[var(--color-canvas)]/70">
                        <td className="px-4 py-3">
                          <span dir="ltr" className="font-mono font-semibold text-[var(--color-ink)]">
                            {order.orderNumber}
                          </span>
                          <span className="block text-[11px] text-[var(--color-ink-subtle)]">
                            {formatOrderDate(order.createdAt)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-[var(--color-ink)]">{order.customerName}</p>
                          <span dir="ltr" className="text-xs text-[var(--color-ink-muted)]">
                            {order.customerPhone}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-[var(--color-ink)] tabular-nums">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`تغيير حالة الطلب ${order.orderNumber}`}
                            value={order.status}
                            onChange={(event) =>
                              void handleOrderStatusChange(
                                order.id,
                                event.target.value as OrderStatus,
                              )
                            }
                            className={`h-9 px-2.5 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-xs font-semibold cursor-pointer ${ORDER_STATUS_CLASSES[order.status]}`}
                          >
                            <option value="pending">{ORDER_STATUS_LABELS.pending}</option>
                            <option value="confirmed">{ORDER_STATUS_LABELS.confirmed}</option>
                            <option value="delivered">{ORDER_STATUS_LABELS.delivered}</option>
                            <option value="cancelled">{ORDER_STATUS_LABELS.cancelled}</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-left">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedOrderId((prev) => (prev === order.id ? null : order.id))
                            }
                            className="text-xs font-semibold text-[var(--color-accent)] hover:underline cursor-pointer"
                          >
                            {selectedOrderId === order.id ? 'إخفاء' : 'عرض'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {selectedOrder ? (
                <aside className="lg:col-span-5 bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[var(--color-border-subtle)]">
                    <h3 className="text-base font-bold text-[var(--color-ink)]">
                      تفاصيل الطلب{' '}
                      <span dir="ltr" className="font-mono">
                        {selectedOrder.orderNumber}
                      </span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(null)}
                      aria-label="إغلاق تفاصيل الطلب"
                      className="p-1 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--color-ink-muted)]">العميل</span>
                      <span className="text-[var(--color-ink)] font-medium">
                        {selectedOrder.customerName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--color-ink-muted)]">الهاتف</span>
                      <span dir="ltr" className="text-[var(--color-ink)] font-medium">
                        {selectedOrder.customerPhone}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[var(--color-ink-muted)]">المدينة</span>
                      <span className="text-[var(--color-ink)]">{selectedOrder.city || '—'}</span>
                    </div>
                    <div className="space-y-1 pt-1">
                      <span className="text-[var(--color-ink-muted)] block text-xs">العنوان:</span>
                      <p className="text-[var(--color-ink)] text-sm">
                        {selectedOrder.shippingAddress}
                      </p>
                    </div>
                    {selectedOrder.notes ? (
                      <div className="space-y-1 pt-1">
                        <span className="text-[var(--color-ink-muted)] block text-xs">ملاحظات:</span>
                        <p className="text-[var(--color-ink)] text-sm">{selectedOrder.notes}</p>
                      </div>
                    ) : null}
                  </div>

                  <div className="pt-3 border-t border-[var(--color-border-subtle)] space-y-2">
                    <h4 className="text-xs font-semibold text-[var(--color-ink-muted)]">المنتجات</h4>
                    <ul className="space-y-2 text-sm">
                      {selectedOrder.items.map((item) => (
                        <li
                          key={`${selectedOrder.id}-${item.productId}-${item.variantId}`}
                          className="flex justify-between gap-3"
                        >
                          <span className="text-[var(--color-ink)]">
                            {item.nameAr}{' '}
                            <span className="text-xs text-[var(--color-ink-muted)]">
                              ({item.variantNameAr} × {item.quantity})
                            </span>
                          </span>
                          <span className="tabular-nums font-medium text-[var(--color-ink)]">
                            {formatPrice(item.lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-[var(--color-border-subtle)] space-y-1.5 text-sm">
                    <div className="flex justify-between text-[var(--color-ink-muted)]">
                      <span>المجموع الفرعي</span>
                      <span className="tabular-nums">{formatPrice(selectedOrder.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-[var(--color-ink-muted)]">
                      <span>الشحن</span>
                      <span className="tabular-nums">
                        {selectedOrder.shippingFee === 0
                          ? 'مجاني'
                          : formatPrice(selectedOrder.shippingFee)}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold text-[var(--color-ink)] pt-1.5">
                      <span>الإجمالي</span>
                      <span className="tabular-nums">{formatPrice(selectedOrder.total)}</span>
                    </div>
                  </div>
                </aside>
              ) : null}
            </div>
          )}
        </div>
      ) : null}

      {/* ---------------- TAB 3: STORE SETTINGS ---------------- */}
      {!loading && activeTab === 'settings' ? (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-2xl bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-xl p-6 space-y-5"
        >
          <h2 className="text-lg font-semibold text-[var(--color-ink)]">إعدادات المتجر والتواصل</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
                اسم المتجر
              </label>
              <input
                type="text"
                required
                value={settingsForm.storeName}
                onChange={(event) =>
                  setSettingsForm((p) => ({ ...p, storeName: event.target.value }))
                }
                className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
                رقم الهاتف
              </label>
              <input
                type="tel"
                dir="ltr"
                value={settingsForm.phone}
                onChange={(event) =>
                  setSettingsForm((p) => ({ ...p, phone: event.target.value }))
                }
                className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] text-right"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
              العنوان الترويجي في الصفحة الرئيسية
            </label>
            <input
              type="text"
              value={settingsForm.taglineAr}
              onChange={(event) =>
                setSettingsForm((p) => ({ ...p, taglineAr: event.target.value }))
              }
              className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
                البريد الإلكتروني للتواصل
              </label>
              <input
                type="email"
                dir="ltr"
                value={settingsForm.contactEmail}
                onChange={(event) =>
                  setSettingsForm((p) => ({ ...p, contactEmail: event.target.value }))
                }
                className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] text-right"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
                الموقع / العنوان
              </label>
              <input
                type="text"
                value={settingsForm.addressAr}
                onChange={(event) =>
                  setSettingsForm((p) => ({ ...p, addressAr: event.target.value }))
                }
                className="w-full h-10 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)]"
              />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[var(--color-border-subtle)]">
            <label className="block text-xs font-medium text-[var(--color-ink-muted)]">
              شعار المتجر (اختياري)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] text-xs font-medium text-[var(--color-ink)] cursor-pointer hover:border-[var(--color-accent)]">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{uploadingLogo ? 'جاري الرفع...' : 'رفع شعار'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={uploadingLogo}
                  onChange={(event) => void handleImageFileUpload(event, 'logo')}
                />
              </label>
              {settingsForm.logoUrl ? (
                <button
                  type="button"
                  onClick={() => setSettingsForm((p) => ({ ...p, logoUrl: '' }))}
                  className="text-xs text-red-500 hover:underline cursor-pointer"
                >
                  إزالة الشعار
                </button>
              ) : null}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-[var(--color-border-subtle)]">
            <h3 className="text-xs font-semibold text-[var(--color-ink-muted)]">
              روابط التواصل الاجتماعي
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(['instagram', 'x', 'whatsapp', 'snapchat'] as const).map((key) => (
                <div key={key} className="space-y-1">
                  <label className="block text-xs text-[var(--color-ink-muted)] capitalize">
                    {key}
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={settingsForm.socialLinks[key]}
                    onChange={(event) =>
                      setSettingsForm((p) => ({
                        ...p,
                        socialLinks: {
                          ...p.socialLinks,
                          [key]: event.target.value,
                        },
                      }))
                    }
                    placeholder={`https://${key === 'whatsapp' ? 'wa.me/...' : `${key}.com/...`}`}
                    className="w-full h-9 px-3 rounded-lg bg-[var(--color-canvas)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-accent)] text-right"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] disabled:opacity-60 cursor-pointer"
          >
            {savingSettings ? 'جاري الحفظ...' : 'حفظ إعدادات المتجر'}
          </button>
        </form>
      ) : null}
    </section>
  );
}
