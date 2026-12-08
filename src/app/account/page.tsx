"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User as UserIcon,
  MapPin,
  Package,
  Heart,
  LogOut,
  Trash2,
  Plus,
  ExternalLink,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CartDrawer } from "@/components/CartDrawer";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";
import { ProductDTO, UserAddress } from "@/types/store";
import { formatINR } from "@/lib/format";

interface OrderSummaryDTO {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  items: { name: string; variantLabel: string; quantity: number }[];
}

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "orders";

  const { user, authLoading, refreshUser, notify } = useStore();
  const [tab, setTab] = useState(initialTab);
  const [prevUrlTab, setPrevUrlTab] = useState(initialTab);
  const urlTab = searchParams.get("tab") || "orders";
  if (urlTab !== prevUrlTab) {
    setPrevUrlTab(urlTab);
    setTab(urlTab);
  }

  // Profile state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Addresses
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: true,
  });

  // Orders & Wishlist
  const [orders, setOrders] = useState<OrderSummaryDTO[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<ProductDTO[]>([]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setName(user.name);
      setPhone(user.phone || "");
      setAddresses(user.addresses || []);
    });

    fetch("/api/account/orders")
      .then((r) => r.json())
      .then((d) => {
        if (active) setOrders(d.orders || []);
      })
      .catch(() => {});

    fetch("/api/account/wishlist")
      .then((r) => r.json())
      .then((d) => {
        if (active) setWishlistProducts(d.products || []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [user]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshUser();
    notify("Signed out.");
    router.push("/");
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      if (!res.ok) throw new Error("Unable to update profile.");
      await refreshUser();
      notify("Profile updated.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Error saving profile", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addrForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to save address.");
      setAddresses(data.addresses || []);
      setShowAddressForm(false);
      setAddrForm({
        label: "Home",
        fullName: "",
        phone: "",
        line1: "",
        line2: "",
        city: "",
        state: "",
        pincode: "",
        isDefault: false,
      });
      await refreshUser();
      notify("Address saved.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Address error", "error");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = await res.json();
      setAddresses(data.addresses || []);
      await refreshUser();
      notify("Address removed.");
    }
  };

  if (authLoading) {
    return <div className="py-20 text-center text-sm">Loading account...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <h1 className="font-serif-editorial text-3xl font-semibold text-[#152B1F] mb-3">
          Your Trikuta Account
        </h1>
        <p className="text-sm text-[#566159] mb-6">
          Sign in to view your order history, track shipments, manage saved
          addresses, and access your wishlist.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            href="/login?next=/account"
            className="px-6 py-3 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="px-6 py-3 border border-[#152B1F] text-[#152B1F] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DFD5C7] pb-6 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#8C6239] font-semibold mb-1">
            Customer Account
          </p>
          <h1 className="font-serif-editorial text-4xl font-semibold text-[#152B1F]">
            Namaste, {user.name}
          </h1>
          <p className="text-sm text-[#566159] mt-1">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="px-4 py-2 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider rounded-sm"
            >
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#D4C8B8] text-xs font-semibold uppercase tracking-wider text-[#152B1F] hover:bg-[#F2EBE0] rounded-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { id: "orders", label: `Orders (${orders.length})`, icon: Package },
          { id: "addresses", label: `Addresses (${addresses.length})`, icon: MapPin },
          { id: "wishlist", label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
          { id: "profile", label: "Profile", icon: UserIcon },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] rounded-sm border transition-colors ${
                active
                  ? "bg-[#152B1F] text-[#FAF7F2] border-[#152B1F]"
                  : "bg-white text-[#1C231F] border-[#DFD5C7] hover:bg-[#F2EBE0]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white border border-[#E6DCCF] rounded-sm p-10 text-center">
              <p className="font-serif-editorial text-2xl text-[#152B1F] mb-2">
                No orders yet
              </p>
              <p className="text-sm text-[#566159] mb-5">
                When you place an order, you can track its packing and dispatch
                here.
              </p>
              <Link
                href="/shop"
                className="inline-block px-6 py-2.5 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider rounded-sm"
              >
                Explore Pantry
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order._id}
                className="bg-white border border-[#E6DCCF] rounded-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-semibold text-[#152B1F]">
                      {order.orderNumber}
                    </span>
                    <span className="px-2.5 py-0.5 text-[11px] uppercase font-medium bg-[#F2EBE0] text-[#152B1F] rounded-xs">
                      {order.orderStatus}
                    </span>
                    <span className="text-xs text-[#566159]">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-[#566159]">
                    {order.items
                      .map((i) => `${i.name} (${i.variantLabel}) × ${i.quantity}`)
                      .join(", ")}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-base font-semibold text-[#152B1F]">
                    {formatINR(order.totalAmount)}
                  </span>
                  <Link
                    href={`/orders/${order.orderNumber}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#152B1F] text-xs font-semibold uppercase tracking-wider text-[#152B1F] hover:bg-[#152B1F] hover:text-[#FAF7F2] rounded-sm transition-colors"
                  >
                    Track / Details <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Addresses Tab */}
      {tab === "addresses" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
              Saved Delivery Addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowAddressForm((s) => !s)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider rounded-sm"
            >
              <Plus className="w-4 h-4" /> Add Address
            </button>
          </div>

          {showAddressForm && (
            <form
              onSubmit={handleAddAddress}
              className="bg-white border border-[#E6DCCF] rounded-sm p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                type="text"
                required
                value={addrForm.label}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, label: e.target.value })
                }
                placeholder="Label (Home / Office)"
                className="px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
              />
              <input
                type="text"
                required
                value={addrForm.fullName}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, fullName: e.target.value })
                }
                placeholder="Recipient Full Name *"
                className="px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
              />
              <input
                type="tel"
                required
                value={addrForm.phone}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, phone: e.target.value })
                }
                placeholder="Phone Number *"
                className="px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
              />
              <input
                type="text"
                required
                value={addrForm.pincode}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, pincode: e.target.value })
                }
                placeholder="PIN Code *"
                className="px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
              />
              <input
                type="text"
                required
                value={addrForm.line1}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, line1: e.target.value })
                }
                placeholder="House No, Street, Locality *"
                className="sm:col-span-2 px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
              />
              <input
                type="text"
                required
                value={addrForm.city}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, city: e.target.value })
                }
                placeholder="City *"
                className="px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
              />
              <input
                type="text"
                required
                value={addrForm.state}
                onChange={(e) =>
                  setAddrForm({ ...addrForm, state: e.target.value })
                }
                placeholder="State *"
                className="px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
              />
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddressForm(false)}
                  className="px-4 py-2 border border-[#D4C8B8] text-xs font-semibold uppercase rounded-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase rounded-sm"
                >
                  Save Address
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className="bg-white border border-[#E6DCCF] rounded-sm p-5 flex justify-between gap-4"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#152B1F]">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="text-[10px] uppercase px-2 py-0.5 bg-[#F2EBE0] text-[#8C6239] font-semibold rounded-xs">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="font-medium">{addr.fullName}</p>
                  <p className="text-xs text-[#566159]">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city},{" "}
                    {addr.state} — {addr.pincode}
                  </p>
                  <p className="text-xs text-[#566159]">Phone: {addr.phone}</p>
                </div>
                {addr._id && (
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr._id!)}
                    className="p-2 text-[#8A8F85] hover:text-[#8B2E28] self-start"
                    aria-label="Delete address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Wishlist Tab */}
      {tab === "wishlist" && (
        <div>
          {wishlistProducts.length === 0 ? (
            <div className="bg-white border border-[#E6DCCF] rounded-sm p-10 text-center">
              <p className="font-serif-editorial text-2xl text-[#152B1F] mb-2">
                Your wishlist is empty
              </p>
              <p className="text-sm text-[#566159] mb-5">
                Tap the heart icon on any product to save it for later.
              </p>
              <Link
                href="/shop"
                className="inline-block px-6 py-2.5 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-wider rounded-sm"
              >
                Browse Shop
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {wishlistProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile Tab */}
      {tab === "profile" && (
        <form
          onSubmit={handleProfileSave}
          className="max-w-lg bg-white border border-[#E6DCCF] rounded-sm p-6 space-y-4"
        >
          <h2 className="font-serif-editorial text-2xl font-semibold text-[#152B1F]">
            Personal Details
          </h2>
          <div>
            <label className="block text-xs font-medium text-[#152B1F] mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#152B1F] mb-1">
              Email Address
            </label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full px-3.5 py-2.5 bg-[#EFE8DC] border border-[#D4C8B8] rounded-sm text-sm text-[#566159]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#152B1F] mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#D4C8B8] rounded-sm text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-6 py-3 bg-[#152B1F] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.12em] rounded-sm"
          >
            {savingProfile ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <SiteHeader />
      <CartDrawer />
      <main className="flex-1">
        <Suspense fallback={<div className="p-12 text-center">Loading...</div>}>
          <AccountContent />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
