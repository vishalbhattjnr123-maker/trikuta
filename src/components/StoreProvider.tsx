"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AuthUser, CartItem, ProductDTO, ProductVariantDTO } from "@/types/store";

interface ToastMessage {
  id: number;
  text: string;
  tone?: "success" | "error" | "info";
}

interface StoreContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (
    product: ProductDTO,
    variant?: ProductVariantDTO,
    quantity?: number,
    openDrawer?: boolean
  ) => void;
  updateQuantity: (variantSku: string, quantity: number) => void;
  removeFromCart: (variantSku: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  notify: (text: string, tone?: "success" | "error" | "info") => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "trikuta_cart_v1";
const WISHLIST_STORAGE_KEY = "trikuta_wishlist_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (text: string, tone: "success" | "error" | "info" = "success") => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, text, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setUser(data.user || null);
      if (data.user?.wishlist) {
        setWishlistIds(data.user.wishlist);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await Promise.resolve();
      try {
        const rawCart = localStorage.getItem(CART_STORAGE_KEY);
        if (rawCart) {
          const parsed = JSON.parse(rawCart);
          if (Array.isArray(parsed)) setCart(parsed);
        }
        const rawWish = localStorage.getItem(WISHLIST_STORAGE_KEY);
        if (rawWish) {
          const parsedWish = JSON.parse(rawWish);
          if (Array.isArray(parsedWish)) setWishlistIds(parsedWish);
        }
      } catch {
        // Ignore corrupted local storage
      }
      setCartHydrated(true);
      await refreshUser();
    })();
  }, [refreshUser]);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart, cartHydrated]);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore
    }
  }, [wishlistIds, cartHydrated]);

  const addToCart = useCallback(
    (
      product: ProductDTO,
      variant?: ProductVariantDTO,
      quantity = 1,
      openDrawer = true
    ) => {
      const chosen = variant || product.variants[0];
      if (!chosen || chosen.stock <= 0) {
        notify("This pack size is currently out of stock.", "error");
        return;
      }

      setCart((prev) => {
        const idx = prev.findIndex((i) => i.variantSku === chosen.sku);
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(
            chosen.stock,
            updated[idx].quantity + quantity
          );
          updated[idx] = { ...updated[idx], quantity: nextQty };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product._id,
            slug: product.slug,
            name: product.name,
            image: product.images[0] || "/images/cat-grains.webp",
            variantLabel: chosen.label,
            variantSku: chosen.sku,
            price: chosen.price,
            compareAtPrice: chosen.compareAtPrice,
            quantity: Math.min(chosen.stock, quantity),
            maxStock: chosen.stock,
          },
        ];
      });

      notify(`${product.name} (${chosen.label}) added to bag.`);
      if (openDrawer) setIsCartOpen(true);
    },
    [notify]
  );

  const updateQuantity = useCallback((variantSku: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.variantSku !== variantSku));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.variantSku === variantSku
          ? { ...item, quantity: Math.min(item.maxStock || 50, quantity) }
          : item
      )
    );
  }, []);

  const removeFromCart = useCallback((variantSku: string) => {
    setCart((prev) => prev.filter((i) => i.variantSku !== variantSku));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (user) {
        try {
          const res = await fetch("/api/account/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId }),
          });
          if (res.ok) {
            const data = await res.json();
            setWishlistIds(data.wishlist || []);
            notify(
              data.wishlisted
                ? "Saved to your wishlist."
                : "Removed from wishlist."
            );
            return;
          }
        } catch {
          // fallback below
        }
      }

      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const next = exists
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
        notify(exists ? "Removed from wishlist." : "Saved to wishlist.");
        return next;
      });
    },
    [user, notify]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      user,
      authLoading,
      refreshUser,
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      setIsCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      notify,
    }),
    [
      user,
      authLoading,
      refreshUser,
      cart,
      cartCount,
      cartSubtotal,
      isCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      notify,
    ]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      {/* Subtle Editorial Toast Stack */}
      <div
        className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2 max-w-sm pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-sm px-4 py-3 text-sm shadow-lg border transition-all ${
              t.tone === "error"
                ? "bg-[#5B211E] text-[#FAF7F2] border-[#7D3530]"
                : "bg-[#152B1F] text-[#FAF7F2] border-[#294D38]"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
