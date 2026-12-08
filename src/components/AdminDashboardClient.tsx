"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Tag,
  CreditCard,
  Settings,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  Upload,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useStore } from "./StoreProvider";
import { formatINR } from "@/lib/format";
import {
  CategoryDTO,
  ProductDTO,
  ProductVariantDTO,
  SiteSettingsDTO,
} from "@/types/store";

type AdminTab =
  | "overview"
  | "products"
  | "categories"
  | "orders"
  | "customers"
  | "coupons"
  | "payments"
  | "content"
  | "messages";

interface OverviewData {
  kpis: {
    totalRevenue: number;
    paidRevenue: number;
    totalOrders: number;
    avgOrderValue: number;
    totalProducts: number;
    totalCustomers: number;
  };
  statusCounts: Record<string, number>;
  dailySales: { date: string; revenue: number; orders: number }[];
  topProducts: { name: string; units: number; revenue: number }[];
  lowStockProducts: {
    _id: string;
    name: string;
    variants: { label: string; stock: number; sku: string }[];
  }[];
  razorpayStatus: {
    mode: "test" | "live";
    isConfigured: boolean;
    hasWebhookSecret: boolean;
  };
}

interface AdminOrderDTO {
  _id: string;
  orderNumber: string;
  customerInfo: { name: string; email: string; phone: string };
  totalAmount: number;
  paymentMethod: string;
  paymentMethodDetail?: string;
  paymentStatus: string;
  orderStatus: string;
  trackingNumber?: string;
  trackingCarrier?: string;
  razorpayPaymentId?: string;
  createdAt: string;
  items: { name: string; variantLabel: string; quantity: number; subtotal: number }[];
}

interface AdminCustomerDTO {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  orderCount: number;
  totalSpent: number;
  createdAt: string;
}

interface AdminCouponDTO {
  _id: string;
  code: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usedCount: number;
  expiresAt?: string;
  isActive: boolean;
}

interface AdminTxDTO {
  _id: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  orderNumber?: string;
  amount: number;
  method: string;
  status: string;
  mode: string;
  eventType: string;
  customerEmail?: string;
  createdAt: string;
}

interface AdminMessageDTO {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  createdAt: string;
}

export function AdminDashboardClient() {
  const { notify } = useStore();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(true);

  // Data states
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [orders, setOrders] = useState<AdminOrderDTO[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerDTO[]>([]);
  const [coupons, setCoupons] = useState<AdminCouponDTO[]>([]);
  const [transactions, setTransactions] = useState<AdminTxDTO[]>([]);
  const [settings, setSettings] = useState<SiteSettingsDTO | null>(null);
  const [messages, setMessages] = useState<AdminMessageDTO[]>([]);

  // Product modal / editor state
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [prodForm, setProdForm] = useState({
    name: "",
    slug: "",
    category: "",
    shortDescription: "",
    description: "",
    images: [] as string[],
    variants: [
      {
        label: "500 g",
        weightGrams: 500,
        price: 250,
        compareAtPrice: 295,
        stock: 30,
        sku: "TN-NEW-500",
      },
    ] as ProductVariantDTO[],
    ingredientsText: "",
    storageInstructions:
      "Store in a cool, dry place away from direct sunlight in an airtight container.",
    isBestSeller: false,
    isFeatured: false,
    isActive: true,
  });

  // Category form state
  const [catForm, setCatForm] = useState({
    id: "",
    name: "",
    description: "",
    image: "/images/cat-grains.webp",
    displayOrder: 0,
  });

  // Coupon form state
  const [couponForm, setCouponForm] = useState({
    code: "",
    description: "",
    discountType: "percentage" as "percentage" | "fixed",
    discountValue: 10,
    minOrderAmount: 500,
    maxDiscountAmount: 250,
    usageLimit: "",
  });

  // New Testimonial state
  const [newTestimonial, setNewTestimonial] = useState({
    name: "",
    location: "",
    quote: "",
    rating: 5,
    productTag: "",
  });

  const [uploading, setUploading] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [
        ovRes,
        prRes,
        caRes,
        orRes,
        cuRes,
        coRes,
        txRes,
        seRes,
        msRes,
      ] = await Promise.all([
        fetch("/api/admin/overview"),
        fetch("/api/admin/products"),
        fetch("/api/admin/categories"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/customers"),
        fetch("/api/admin/coupons"),
        fetch("/api/admin/transactions"),
        fetch("/api/admin/settings"),
        fetch("/api/admin/messages"),
      ]);

      if (ovRes.ok) setOverview(await ovRes.json());
      if (prRes.ok) setProducts((await prRes.json()).products || []);
      if (caRes.ok) {
        const cData = await caRes.json();
        setCategories(cData.categories || []);
        setProdForm((f) => ({
          ...f,
          category: f.category || cData.categories?.[0]?._id || "",
        }));
      }
      if (orRes.ok) setOrders((await orRes.json()).orders || []);
      if (cuRes.ok) setCustomers((await cuRes.json()).customers || []);
      if (coRes.ok) setCoupons((await coRes.json()).coupons || []);
      if (txRes.ok) setTransactions((await txRes.json()).transactions || []);
      if (seRes.ok) setSettings((await seRes.json()).settings || null);
      if (msRes.ok) setMessages((await msRes.json()).messages || []);
    } catch {
      notify("Error loading dashboard data.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    Promise.resolve().then(() => loadAll());
  }, [loadAll]);

  const uploadImage = async (file: File): Promise<string | null> => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      notify("Image uploaded & converted to WebP.");
      return data.url as string;
    } catch (err) {
      notify(err instanceof Error ? err.message : "Upload error", "error");
      return null;
    } finally {
      setUploading(false);
    }
  };

  // Product actions
  const openCreateProduct = () => {
    setEditingProduct(null);
    setProdForm({
      name: "",
      slug: "",
      category: categories[0]?._id || "",
      shortDescription: "",
      description: "",
      images: ["/images/cat-grains.webp"],
      variants: [
        {
          label: "500 g",
          weightGrams: 500,
          price: 240,
          compareAtPrice: 280,
          stock: 40,
          sku: `TN-${Date.now().toString().slice(-5)}`,
        },
      ],
      ingredientsText: "100% Pure Natural Grain",
      storageInstructions:
        "Store in a cool, dry place away from direct sunlight in an airtight container.",
      isBestSeller: false,
      isFeatured: false,
      isActive: true,
    });
    setShowProductForm(true);
  };

  const openEditProduct = (p: ProductDTO) => {
    setEditingProduct(p);
    const catId = typeof p.category === "object" ? p.category._id : p.category;
    setProdForm({
      name: p.name,
      slug: p.slug,
      category: catId,
      shortDescription: p.shortDescription,
      description: p.description,
      images: p.images || [],
      variants: p.variants || [],
      ingredientsText: (p.ingredients || []).join(", "),
      storageInstructions: p.storageInstructions || "",
      isBestSeller: p.isBestSeller,
      isFeatured: p.isFeatured,
      isActive: p.isActive,
    });
    setShowProductForm(true);
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: prodForm.name,
      slug: prodForm.slug || undefined,
      category: prodForm.category,
      shortDescription: prodForm.shortDescription,
      description: prodForm.description,
      images: prodForm.images,
      variants: prodForm.variants,
      ingredients: prodForm.ingredientsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      storageInstructions: prodForm.storageInstructions,
      isBestSeller: prodForm.isBestSeller,
      isFeatured: prodForm.isFeatured,
      isActive: prodForm.isActive,
    };

    const url = editingProduct
      ? `/api/admin/products/${editingProduct._id}`
      : "/api/admin/products";
    const method = editingProduct ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Unable to save product.", "error");
      return;
    }
    notify(editingProduct ? "Product updated." : "Product created.");
    setShowProductForm(false);
    loadAll();
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Product deleted.");
      loadAll();
    }
  };

  // Category actions
  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = catForm.id
      ? `/api/admin/categories/${catForm.id}`
      : "/api/admin/categories";
    const method = catForm.id ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: catForm.name,
        description: catForm.description,
        image: catForm.image,
        displayOrder: Number(catForm.displayOrder || 0),
      }),
    });
    if (res.ok) {
      notify(catForm.id ? "Category updated." : "Category created.");
      setCatForm({
        id: "",
        name: "",
        description: "",
        image: "/images/cat-grains.webp",
        displayOrder: 0,
      });
      loadAll();
    }
  };

  const deleteCategory = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("Category removed.");
      loadAll();
    }
  };

  // Order update
  const updateOrder = async (
    id: string,
    updates: {
      orderStatus?: string;
      paymentStatus?: string;
      trackingNumber?: string;
      trackingCarrier?: string;
    }
  ) => {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      notify("Order updated.");
      loadAll();
    }
  };

  // Coupon actions
  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...couponForm,
        usageLimit: couponForm.usageLimit
          ? Number(couponForm.usageLimit)
          : undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Unable to create coupon.", "error");
      return;
    }
    notify(`Coupon ${data.coupon.code} created.`);
    setCouponForm({
      code: "",
      description: "",
      discountType: "percentage",
      discountValue: 10,
      minOrderAmount: 500,
      maxDiscountAmount: 250,
      usageLimit: "",
    });
    loadAll();
  };

  const toggleCoupon = async (c: AdminCouponDTO) => {
    await fetch(`/api/admin/coupons/${c._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    loadAll();
  };

  const deleteCoupon = async (id: string) => {
    await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    notify("Coupon deleted.");
    loadAll();
  };

  // Settings save
  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      notify("Storefront content & settings updated.");
      loadAll();
    } else {
      notify("Unable to save settings.", "error");
    }
  };

  const navItems: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview & Reports", icon: LayoutDashboard },
    { id: "products", label: "Products & Stock", icon: Package },
    { id: "categories", label: "Categories", icon: FolderTree },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "customers", label: "Customers", icon: Users },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "content", label: "Banners & Settings", icon: Settings },
    { id: "messages", label: "Inbox", icon: MessageSquare },
  ];

  const maxDailyRev = Math.max(
    1,
    ...(overview?.dailySales.map((d) => d.revenue) || [1])
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C231F] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#152B1F] text-[#FAF7F2] shrink-0 flex flex-col justify-between p-5">
        <div>
          <div className="pb-5 border-b border-[#FAF7F2]/15">
            <BrandLogo variant="light" compact />
            <p className="mt-2 text-[11px] uppercase tracking-[0.14em] text-[#C9A679]">
              Store Owner Console
            </p>
          </div>

          <nav className="mt-5 flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`shrink-0 flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-medium rounded-sm transition-colors text-left ${
                    active
                      ? "bg-[#C9A679] text-[#152B1F] font-semibold"
                      : "text-[#D7CFC2] hover:bg-[#1D3929] hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block pt-5 border-t border-[#FAF7F2]/15">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs text-[#D7CFC2] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Storefront
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full overflow-x-hidden">
        {loading && !overview ? (
          <p className="text-sm text-[#566159]">Loading dashboard...</p>
        ) : (
          <>
            {/* OVERVIEW & SALES REPORTS */}
            {tab === "overview" && overview && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#152B1F]">
                      Sales &amp; Store Overview
                    </h1>
                    <p className="text-sm text-[#566159]">
                      Live metrics across orders, inventory, and Razorpay
                      transactions.
                    </p>
                  </div>
                  <div
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-sm border text-xs font-medium ${
                      overview.razorpayStatus.isConfigured
                        ? "bg-[#F2F7F3] border-[#BFD4C3] text-[#1D3929]"
                        : "bg-[#FFF8EB] border-[#E7C98F] text-[#7A5316]"
                    }`}
                  >
                    {overview.razorpayStatus.isConfigured ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                    <span>
                      Razorpay ({overview.razorpayStatus.mode.toUpperCase()}):{" "}
                      {overview.razorpayStatus.isConfigured
                        ? "Credentials Configured"
                        : "Keys Not Set in .env.local"}
                    </span>
                  </div>
                </div>

                {/* KPIs */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  {[
                    {
                      label: "Total Revenue",
                      val: formatINR(overview.kpis.totalRevenue),
                    },
                    {
                      label: "Verified Online Revenue",
                      val: formatINR(overview.kpis.paidRevenue),
                    },
                    {
                      label: "Total Orders",
                      val: String(overview.kpis.totalOrders),
                    },
                    {
                      label: "Avg Order Value",
                      val: formatINR(overview.kpis.avgOrderValue),
                    },
                    {
                      label: "Active Customers",
                      val: String(overview.kpis.totalCustomers),
                    },
                  ].map((k) => (
                    <div
                      key={k.label}
                      className="bg-white border border-[#E6DCCF] rounded-sm p-5"
                    >
                      <p className="text-[11px] uppercase tracking-wider text-[#566159]">
                        {k.label}
                      </p>
                      <p className="mt-2 font-serif-editorial text-3xl font-semibold text-[#152B1F]">
                        {k.val}
                      </p>
                    </div>
                  ))}
                </div>

                {/* 7-Day Sales Report & Top Products */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 bg-white border border-[#E6DCCF] rounded-sm p-6">
                    <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F] mb-5">
                      Last 7 Days Revenue
                    </h2>
                    <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
                      {overview.dailySales.map((d) => {
                        const pct = Math.max(
                          6,
                          Math.round((d.revenue / maxDailyRev) * 100)
                        );
                        return (
                          <div
                            key={d.date}
                            className="flex flex-col items-center gap-2 h-full justify-end"
                          >
                            <span className="text-[10px] text-[#566159]">
                              {d.revenue > 0 ? formatINR(d.revenue) : "₹0"}
                            </span>
                            <div
                              className="w-full max-w-[36px] bg-[#152B1F] rounded-t-xs transition-all"
                              style={{ height: `${pct}%` }}
                              title={`${d.date}: ${formatINR(d.revenue)} (${d.orders} orders)`}
                            />
                            <span className="text-[11px] text-[#566159]">
                              {d.date}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white border border-[#E6DCCF] rounded-sm p-6">
                    <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F] mb-4">
                      Top Performing Products
                    </h2>
                    {overview.topProducts.length === 0 ? (
                      <p className="text-sm text-[#566159]">
                        Sales breakdown will appear as orders are placed.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#EFE8DC]">
                        {overview.topProducts.map((tp) => (
                          <div
                            key={tp.name}
                            className="py-3 flex items-center justify-between text-sm"
                          >
                            <div>
                              <p className="font-medium text-[#152B1F]">
                                {tp.name}
                              </p>
                              <p className="text-xs text-[#566159]">
                                {tp.units} units sold
                              </p>
                            </div>
                            <span className="font-semibold text-[#152B1F]">
                              {formatINR(tp.revenue)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Low Stock */}
                {overview.lowStockProducts.length > 0 && (
                  <div className="bg-white border border-[#E6DCCF] rounded-sm p-6">
                    <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F] mb-3">
                      Low Stock Variants (&le; 10 units)
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {overview.lowStockProducts.map((p) => (
                        <div
                          key={p._id}
                          className="p-3 bg-[#FFF8EB] border border-[#E7C98F] rounded-sm text-xs"
                        >
                          <p className="font-semibold text-[#152B1F]">{p.name}</p>
                          {p.variants
                            .filter((v) => v.stock <= 10)
                            .map((v) => (
                              <p key={v.sku} className="text-[#7A5316] mt-0.5">
                                {v.label} ({v.sku}): {v.stock} left
                              </p>
                            ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* PRODUCTS MANAGER */}
            {tab === "products" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F]">
                      Products &amp; Inventory ({products.length})
                    </h1>
                    <p className="text-sm text-[#566159]">
                      Add, edit, upload WebP photography, and manage variant
                      prices, discounts, and stock.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openCreateProduct}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider rounded-sm"
                  >
                    <Plus className="w-4 h-4" /> Add Product
                  </button>
                </div>

                {showProductForm && (
                  <form
                    onSubmit={saveProduct}
                    className="bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-5"
                  >
                    <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-3">
                      <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
                        {editingProduct ? `Edit: ${editingProduct.name}` : "New Product"}
                      </h2>
                      <button
                        type="button"
                        onClick={() => setShowProductForm(false)}
                        className="text-xs text-[#566159] underline"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Product Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={prodForm.name}
                          onChange={(e) =>
                            setProdForm({ ...prodForm, name: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Category *
                        </label>
                        <select
                          required
                          value={prodForm.category}
                          onChange={(e) =>
                            setProdForm({
                              ...prodForm,
                              category: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                        >
                          {categories.map((c) => (
                            <option key={c._id} value={c._id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium mb-1">
                          Short Description *
                        </label>
                        <input
                          type="text"
                          required
                          value={prodForm.shortDescription}
                          onChange={(e) =>
                            setProdForm({
                              ...prodForm,
                              shortDescription: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium mb-1">
                          Full Description *
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={prodForm.description}
                          onChange={(e) =>
                            setProdForm({
                              ...prodForm,
                              description: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Ingredients (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={prodForm.ingredientsText}
                          onChange={(e) =>
                            setProdForm({
                              ...prodForm,
                              ingredientsText: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Storage Instructions
                        </label>
                        <input
                          type="text"
                          value={prodForm.storageInstructions}
                          onChange={(e) =>
                            setProdForm({
                              ...prodForm,
                              storageInstructions: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                        />
                      </div>
                    </div>

                    {/* Product Images */}
                    <div className="space-y-2">
                      <label className="block text-xs font-medium">
                        Product Images (Upload auto-converts to WebP)
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        {prodForm.images.map((img, i) => (
                          <div
                            key={`${img}-${i}`}
                            className="relative w-20 h-20 border border-[#D4C8B8] rounded-sm overflow-hidden group"
                          >
                            <Image
                              src={img}
                              alt="Product"
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setProdForm({
                                  ...prodForm,
                                  images: prodForm.images.filter(
                                    (_, idx) => idx !== i
                                  ),
                                })
                              }
                              className="absolute inset-0 bg-black/50 text-white text-[10px] opacity-0 group-hover:opacity-100 flex items-center justify-center"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                        <label className="w-20 h-20 border border-dashed border-[#8C6239] rounded-sm flex flex-col items-center justify-center text-[11px] text-[#8C6239] cursor-pointer hover:bg-[#F2EBE0]">
                          <Upload className="w-4 h-4 mb-1" />
                          {uploading ? "..." : "Upload"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const url = await uploadImage(file);
                              if (url) {
                                setProdForm((prev) => ({
                                  ...prev,
                                  images: [...prev.images, url],
                                }));
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    {/* Variants */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium">
                          Pack Variants, Prices, Discounts &amp; Stock
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setProdForm({
                              ...prodForm,
                              variants: [
                                ...prodForm.variants,
                                {
                                  label: "1 kg",
                                  weightGrams: 1000,
                                  price: 450,
                                  compareAtPrice: 520,
                                  stock: 25,
                                  sku: `TN-${Date.now().toString().slice(-5)}`,
                                },
                              ],
                            })
                          }
                          className="text-xs text-[#8C6239] font-semibold underline"
                        >
                          + Add Pack Variant
                        </button>
                      </div>
                      <div className="space-y-2">
                        {prodForm.variants.map((v, idx) => (
                          <div
                            key={idx}
                            className="grid grid-cols-2 sm:grid-cols-6 gap-2 p-3 bg-[#FAF7F2] border border-[#E6DCCF] rounded-sm text-xs"
                          >
                            <input
                              type="text"
                              placeholder="Pack (e.g. 500 g)"
                              value={v.label}
                              onChange={(e) => {
                                const next = [...prodForm.variants];
                                next[idx] = { ...v, label: e.target.value };
                                setProdForm({ ...prodForm, variants: next });
                              }}
                              className="px-2 py-1.5 bg-white border border-[#D4C8B8] rounded-xs"
                            />
                            <input
                              type="text"
                              placeholder="SKU"
                              value={v.sku}
                              onChange={(e) => {
                                const next = [...prodForm.variants];
                                next[idx] = { ...v, sku: e.target.value };
                                setProdForm({ ...prodForm, variants: next });
                              }}
                              className="px-2 py-1.5 bg-white border border-[#D4C8B8] rounded-xs"
                            />
                            <input
                              type="number"
                              placeholder="Price ₹"
                              value={v.price}
                              onChange={(e) => {
                                const next = [...prodForm.variants];
                                next[idx] = {
                                  ...v,
                                  price: Number(e.target.value),
                                };
                                setProdForm({ ...prodForm, variants: next });
                              }}
                              className="px-2 py-1.5 bg-white border border-[#D4C8B8] rounded-xs"
                            />
                            <input
                              type="number"
                              placeholder="MRP ₹"
                              value={v.compareAtPrice || ""}
                              onChange={(e) => {
                                const next = [...prodForm.variants];
                                next[idx] = {
                                  ...v,
                                  compareAtPrice: e.target.value
                                    ? Number(e.target.value)
                                    : undefined,
                                };
                                setProdForm({ ...prodForm, variants: next });
                              }}
                              className="px-2 py-1.5 bg-white border border-[#D4C8B8] rounded-xs"
                            />
                            <input
                              type="number"
                              placeholder="Stock"
                              value={v.stock}
                              onChange={(e) => {
                                const next = [...prodForm.variants];
                                next[idx] = {
                                  ...v,
                                  stock: Number(e.target.value),
                                };
                                setProdForm({ ...prodForm, variants: next });
                              }}
                              className="px-2 py-1.5 bg-white border border-[#D4C8B8] rounded-xs"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setProdForm({
                                  ...prodForm,
                                  variants: prodForm.variants.filter(
                                    (_, i) => i !== idx
                                  ),
                                })
                              }
                              className="px-2 py-1.5 text-[#8B2E28] border border-[#E5B8B8] rounded-xs hover:bg-[#FDF2F2]"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-6 text-xs">
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={prodForm.isBestSeller}
                          onChange={(e) =>
                            setProdForm({
                              ...prodForm,
                              isBestSeller: e.target.checked,
                            })
                          }
                          className="accent-[#152B1F]"
                        />
                        Best Seller
                      </label>
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={prodForm.isFeatured}
                          onChange={(e) =>
                            setProdForm({
                              ...prodForm,
                              isFeatured: e.target.checked,
                            })
                          }
                          className="accent-[#152B1F]"
                        />
                        Featured
                      </label>
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={prodForm.isActive}
                          onChange={(e) =>
                            setProdForm({
                              ...prodForm,
                              isActive: e.target.checked,
                            })
                          }
                          className="accent-[#152B1F]"
                        />
                        Active on Storefront
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider rounded-sm"
                    >
                      Save Product
                    </button>
                  </form>
                )}

                <div className="bg-white border border-[#E6DCCF] rounded-sm overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F2EBE0] text-xs uppercase text-[#566159]">
                      <tr>
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">Stock</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE8DC]">
                      {products.map((p) => {
                        const totalStock = p.variants.reduce(
                          (s, v) => s + v.stock,
                          0
                        );
                        const catName =
                          typeof p.category === "object" && p.category
                            ? p.category.name
                            : "";
                        return (
                          <tr key={p._id} className="hover:bg-[#FAF7F2]">
                            <td className="px-4 py-3 flex items-center gap-3">
                              <div className="relative w-10 h-10 bg-[#F2EBE0] rounded-xs overflow-hidden shrink-0">
                                <Image
                                  src={p.images[0] || "/images/cat-grains.webp"}
                                  alt={p.name}
                                  fill
                                  sizes="40px"
                                  className="object-cover"
                                />
                              </div>
                              <span className="font-medium text-[#152B1F]">
                                {p.name}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-xs text-[#566159]">
                              {catName}
                            </td>
                            <td className="px-4 py-3 font-medium">
                              {formatINR(p.price)}
                            </td>
                            <td className="px-4 py-3 text-xs">
                              {totalStock} units ({p.variants.length} packs)
                            </td>
                            <td className="px-4 py-3 text-xs">
                              {p.isActive ? "Active" : "Hidden"}
                            </td>
                            <td className="px-4 py-3 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() => openEditProduct(p)}
                                className="p-1.5 text-[#152B1F] hover:bg-[#F2EBE0] rounded-xs"
                                aria-label="Edit product"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProduct(p._id)}
                                className="p-1.5 text-[#8B2E28] hover:bg-[#FDF2F2] rounded-xs"
                                aria-label="Delete product"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CATEGORIES MANAGER */}
            {tab === "categories" && (
              <div className="space-y-6">
                <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F]">
                  Categories
                </h1>

                <form
                  onSubmit={saveCategory}
                  className="bg-white border border-[#E6DCCF] rounded-sm p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                >
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Category Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={catForm.name}
                      onChange={(e) =>
                        setCatForm({ ...catForm, name: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      value={catForm.description}
                      onChange={(e) =>
                        setCatForm({ ...catForm, description: e.target.value })
                      }
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Image (Upload or Path)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={catForm.image}
                        onChange={(e) =>
                          setCatForm({ ...catForm, image: e.target.value })
                        }
                        className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-xs"
                      />
                      <label className="px-2.5 py-2 border border-[#D4C8B8] rounded-sm cursor-pointer text-xs">
                        <Upload className="w-4 h-4" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const u = await uploadImage(f);
                            if (u) setCatForm({ ...catForm, image: u });
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="py-2.5 px-4 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase rounded-sm"
                  >
                    {catForm.id ? "Update Category" : "Add Category"}
                  </button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categories.map((c) => (
                    <div
                      key={c._id}
                      className="bg-white border border-[#E6DCCF] rounded-sm p-4 flex items-center gap-4"
                    >
                      <div className="relative w-16 h-16 bg-[#F2EBE0] rounded-sm overflow-hidden shrink-0">
                        <Image
                          src={c.image}
                          alt={c.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-[#152B1F]">{c.name}</p>
                        <p className="text-xs text-[#566159] truncate">
                          {c.description}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setCatForm({
                              id: c._id,
                              name: c.name,
                              description: c.description,
                              image: c.image,
                              displayOrder: c.displayOrder,
                            })
                          }
                          className="p-1.5 text-[#152B1F]"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCategory(c._id)}
                          className="p-1.5 text-[#8B2E28]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ORDERS MANAGER */}
            {tab === "orders" && (
              <div className="space-y-6">
                <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F]">
                  Orders Management ({orders.length})
                </h1>

                <div className="space-y-4">
                  {orders.map((o) => (
                    <div
                      key={o._id}
                      className="bg-white border border-[#E6DCCF] rounded-sm p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="font-semibold text-[#152B1F]">
                            {o.orderNumber}
                          </span>
                          <span className="ml-3 text-xs text-[#566159]">
                            {o.customerInfo.name} ({o.customerInfo.email}) •{" "}
                            {o.customerInfo.phone}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-[#152B1F]">
                            {formatINR(o.totalAmount)}
                          </span>
                          <span className="px-2 py-0.5 text-[11px] bg-[#F2EBE0] rounded-xs uppercase">
                            {o.paymentMethod} ({o.paymentStatus})
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-[#566159]">
                        Items:{" "}
                        {o.items
                          .map(
                            (i) =>
                              `${i.name} (${i.variantLabel}) × ${i.quantity}`
                          )
                          .join(", ")}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#EFE8DC] text-xs">
                        <label className="flex items-center gap-1.5">
                          <span className="text-[#566159]">Order Status:</span>
                          <select
                            value={o.orderStatus}
                            onChange={(e) =>
                              updateOrder(o._id, {
                                orderStatus: e.target.value,
                              })
                            }
                            className="px-2.5 py-1.5 border border-[#D4C8B8] rounded-xs bg-[#FAF7F2]"
                          >
                            {[
                              "placed",
                              "confirmed",
                              "packed",
                              "shipped",
                              "delivered",
                              "cancelled",
                            ].map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="flex items-center gap-1.5">
                          <span className="text-[#566159]">Payment:</span>
                          <select
                            value={o.paymentStatus}
                            onChange={(e) =>
                              updateOrder(o._id, {
                                paymentStatus: e.target.value,
                              })
                            }
                            className="px-2.5 py-1.5 border border-[#D4C8B8] rounded-xs bg-[#FAF7F2]"
                          >
                            {[
                              "pending",
                              "paid",
                              "cod_pending",
                              "failed",
                              "refunded",
                            ].map((ps) => (
                              <option key={ps} value={ps}>
                                {ps}
                              </option>
                            ))}
                          </select>
                        </label>

                        <input
                          type="text"
                          defaultValue={o.trackingNumber || ""}
                          placeholder="Tracking / AWB #"
                          onBlur={(e) => {
                            if (e.target.value !== (o.trackingNumber || "")) {
                              updateOrder(o._id, {
                                trackingNumber: e.target.value,
                              });
                            }
                          }}
                          className="px-2.5 py-1.5 border border-[#D4C8B8] rounded-xs bg-[#FAF7F2]"
                        />

                        <Link
                          href={`/orders/${o.orderNumber}`}
                          target="_blank"
                          className="ml-auto text-[#8C6239] underline"
                        >
                          View Invoice / Tracking
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CUSTOMERS */}
            {tab === "customers" && (
              <div className="space-y-6">
                <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F]">
                  Customers ({customers.length})
                </h1>
                <div className="bg-white border border-[#E6DCCF] rounded-sm overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F2EBE0] text-xs uppercase text-[#566159]">
                      <tr>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Phone</th>
                        <th className="px-4 py-3">Orders</th>
                        <th className="px-4 py-3">Total Spent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE8DC]">
                      {customers.map((c) => (
                        <tr key={c._id}>
                          <td className="px-4 py-3 font-medium">{c.name}</td>
                          <td className="px-4 py-3 text-xs text-[#566159]">
                            {c.email}
                          </td>
                          <td className="px-4 py-3 text-xs">{c.phone || "—"}</td>
                          <td className="px-4 py-3">{c.orderCount}</td>
                          <td className="px-4 py-3 font-semibold">
                            {formatINR(c.totalSpent)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* COUPONS */}
            {tab === "coupons" && (
              <div className="space-y-6">
                <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F]">
                  Coupon Codes
                </h1>
                <form
                  onSubmit={createCoupon}
                  className="bg-white border border-[#E6DCCF] rounded-sm p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
                >
                  <div>
                    <label className="block text-xs mb-1">Code *</label>
                    <input
                      type="text"
                      required
                      value={couponForm.code}
                      onChange={(e) =>
                        setCouponForm({
                          ...couponForm,
                          code: e.target.value.toUpperCase(),
                        })
                      }
                      placeholder="HARVEST15"
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1">Type</label>
                    <select
                      value={couponForm.discountType}
                      onChange={(e) =>
                        setCouponForm({
                          ...couponForm,
                          discountType: e.target.value as "percentage" | "fixed",
                        })
                      }
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed (₹)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs mb-1">Value *</label>
                    <input
                      type="number"
                      required
                      value={couponForm.discountValue}
                      onChange={(e) =>
                        setCouponForm({
                          ...couponForm,
                          discountValue: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1">Min Order ₹</label>
                    <input
                      type="number"
                      value={couponForm.minOrderAmount}
                      onChange={(e) =>
                        setCouponForm({
                          ...couponForm,
                          minOrderAmount: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1">Description</label>
                    <input
                      type="text"
                      value={couponForm.description}
                      onChange={(e) =>
                        setCouponForm({
                          ...couponForm,
                          description: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-2.5 px-4 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase rounded-sm"
                  >
                    Create Coupon
                  </button>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {coupons.map((c) => (
                    <div
                      key={c._id}
                      className="bg-white border border-[#E6DCCF] rounded-sm p-4 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-semibold text-[#152B1F]">
                          {c.code}{" "}
                          <span className="text-xs font-normal text-[#8C6239]">
                            (
                            {c.discountType === "percentage"
                              ? `${c.discountValue}% off`
                              : `${formatINR(c.discountValue)} off`}
                            )
                          </span>
                        </p>
                        <p className="text-xs text-[#566159]">
                          Min order {formatINR(c.minOrderAmount)} • Used{" "}
                          {c.usedCount} times
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCoupon(c)}
                          className={`px-3 py-1 text-xs rounded-xs border ${
                            c.isActive
                              ? "bg-[#F2F7F3] border-[#BFD4C3] text-[#1D3929]"
                              : "bg-[#EFE8DC] text-[#566159]"
                          }`}
                        >
                          {c.isActive ? "Active" : "Paused"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCoupon(c._id)}
                          className="p-1.5 text-[#8B2E28]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PAYMENTS & TRANSACTIONS */}
            {tab === "payments" && (
              <div className="space-y-6">
                <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F]">
                  Payment Transactions Log
                </h1>
                <div className="bg-white border border-[#E6DCCF] rounded-sm overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#F2EBE0] text-xs uppercase text-[#566159]">
                      <tr>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Gateway / Order ID</th>
                        <th className="px-4 py-3">Order #</th>
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3">Mode</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE8DC]">
                      {transactions.map((t) => (
                        <tr key={t._id}>
                          <td className="px-4 py-3 text-xs text-[#566159]">
                            {new Date(t.createdAt).toLocaleString("en-IN")}
                          </td>
                          <td className="px-4 py-3 text-xs font-mono">
                            {t.razorpayPaymentId || t.razorpayOrderId}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {t.orderNumber || "—"}
                          </td>
                          <td className="px-4 py-3 text-xs">{t.method}</td>
                          <td className="px-4 py-3 text-xs uppercase">
                            {t.mode}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold">
                            {t.status}
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            {formatINR(t.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* BANNERS, TESTIMONIALS & SITE SETTINGS */}
            {tab === "content" && settings && (
              <form onSubmit={saveSettings} className="space-y-8">
                <div className="flex items-center justify-between">
                  <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F]">
                    Banners, Content &amp; Store Settings
                  </h1>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider rounded-sm"
                  >
                    Save All Settings
                  </button>
                </div>

                {/* Announcement & Hero */}
                <div className="bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-4">
                  <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
                    Homepage Announcement &amp; Hero Banner
                  </h2>
                  <label className="inline-flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={settings.announcementEnabled}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          announcementEnabled: e.target.checked,
                        })
                      }
                      className="accent-[#152B1F]"
                    />
                    Show Top Announcement Bar
                  </label>
                  <input
                    type="text"
                    value={settings.announcementText}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        announcementText: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Hero Headline
                      </label>
                      <input
                        type="text"
                        value={settings.heroTitle}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            heroTitle: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Hero Banner Image
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={settings.heroImage}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              heroImage: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-xs"
                        />
                        <label className="px-3 py-2 border border-[#D4C8B8] rounded-sm cursor-pointer flex items-center gap-1 text-xs">
                          <Upload className="w-4 h-4" />
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const u = await uploadImage(f);
                              if (u) setSettings({ ...settings, heroImage: u });
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Hero Subtitle
                    </label>
                    <textarea
                      rows={2}
                      value={settings.heroSubtitle}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          heroSubtitle: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                    />
                  </div>
                </div>

                {/* Shipping & COD */}
                <div className="bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-4">
                  <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
                    Shipping &amp; Cash on Delivery
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Free Shipping Above (₹)
                      </label>
                      <input
                        type="number"
                        value={settings.freeShippingThreshold}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            freeShippingThreshold: Number(e.target.value),
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Standard Shipping Fee (₹)
                      </label>
                      <input
                        type="number"
                        value={settings.standardShippingCharge}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            standardShippingCharge: Number(e.target.value),
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-sm pt-4">
                      <input
                        type="checkbox"
                        checked={settings.codEnabled}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            codEnabled: e.target.checked,
                          })
                        }
                        className="accent-[#152B1F] w-4 h-4"
                      />
                      Enable Cash on Delivery (COD)
                    </label>
                  </div>
                </div>

                {/* Testimonials Manager */}
                <div className="bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-4">
                  <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
                    Customer Testimonials
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      placeholder="Customer Name"
                      value={newTestimonial.name}
                      onChange={(e) =>
                        setNewTestimonial({
                          ...newTestimonial,
                          name: e.target.value,
                        })
                      }
                      className="px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-xs"
                    />
                    <input
                      type="text"
                      placeholder="City"
                      value={newTestimonial.location}
                      onChange={(e) =>
                        setNewTestimonial({
                          ...newTestimonial,
                          location: e.target.value,
                        })
                      }
                      className="px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Quote"
                      value={newTestimonial.quote}
                      onChange={(e) =>
                        setNewTestimonial({
                          ...newTestimonial,
                          quote: e.target.value,
                        })
                      }
                      className="px-3 py-2 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newTestimonial.name || !newTestimonial.quote)
                          return;
                        setSettings({
                          ...settings,
                          testimonials: [
                            ...(settings.testimonials || []),
                            { ...newTestimonial, isActive: true },
                          ],
                        });
                        setNewTestimonial({
                          name: "",
                          location: "",
                          quote: "",
                          rating: 5,
                          productTag: "",
                        });
                      }}
                      className="px-4 py-2 border border-[#152B1F] text-xs font-semibold uppercase rounded-sm"
                    >
                      + Add Quote
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(settings.testimonials || []).map((t, i) => (
                      <div
                        key={i}
                        className="p-3 bg-[#FAF7F2] border border-[#E6DCCF] rounded-sm flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <span className="font-semibold">{t.name}</span> (
                          {t.location}): &ldquo;{t.quote}&rdquo;
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setSettings({
                              ...settings,
                              testimonials: settings.testimonials.filter(
                                (_, idx) => idx !== i
                              ),
                            })
                          }
                          className="text-[#8B2E28]"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </form>
            )}

            {/* INBOX MESSAGES */}
            {tab === "messages" && (
              <div className="space-y-6">
                <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F]">
                  Contact Form Inquiries ({messages.length})
                </h1>
                {messages.length === 0 ? (
                  <div className="bg-white border border-[#E6DCCF] rounded-sm p-8 text-sm text-[#566159]">
                    No contact messages received yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((m) => (
                      <div
                        key={m._id}
                        className="bg-white border border-[#E6DCCF] rounded-sm p-5 space-y-2"
                      >
                        <div className="flex flex-wrap justify-between gap-2 text-xs text-[#566159]">
                          <span>
                            <strong className="text-[#152B1F]">{m.name}</strong>{" "}
                            ({m.email}
                            {m.phone ? ` • ${m.phone}` : ""})
                          </span>
                          <span>
                            {new Date(m.createdAt).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#152B1F]">
                          {m.subject}
                        </p>
                        <p className="text-sm text-[#4D5850]">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
