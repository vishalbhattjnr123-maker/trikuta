import Product from "@/models/Product";
import Coupon from "@/models/Coupon";
import SiteSettings from "@/models/SiteSettings";
import { IOrderItem } from "@/models/Order";
import mongoose from "mongoose";

export interface CartItemInput {
  productId: string;
  variantSku: string;
  quantity: number;
}

export interface CalculatedOrderSummary {
  items: IOrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  shippingCharge: number;
  totalAmount: number;
  freeShippingThreshold: number;
}

export async function calculateOrderTotals(params: {
  items: CartItemInput[];
  couponCode?: string;
}): Promise<CalculatedOrderSummary> {
  if (!params.items || params.items.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const productIds = params.items.map((i) => {
    if (!mongoose.Types.ObjectId.isValid(i.productId)) {
      throw new Error("Invalid product identifier.");
    }
    return new mongoose.Types.ObjectId(i.productId);
  });

  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  });

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const validatedItems: IOrderItem[] = [];
  let subtotal = 0;

  for (const reqItem of params.items) {
    const qty = Math.floor(Number(reqItem.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
      throw new Error("Invalid item quantity.");
    }

    const product = productMap.get(reqItem.productId);
    if (!product) {
      throw new Error("One or more products are no longer available.");
    }

    const variant =
      product.variants.find((v) => v.sku === reqItem.variantSku) ||
      product.variants[0];

    if (!variant) {
      throw new Error(`No pack size available for ${product.name}.`);
    }

    if (variant.stock < qty) {
      throw new Error(
        `Insufficient stock for ${product.name} (${variant.label}). Available: ${variant.stock}.`
      );
    }

    const lineSubtotal = variant.price * qty;
    subtotal += lineSubtotal;

    validatedItems.push({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0] || "/images/cat-grains.webp",
      variantLabel: variant.label,
      sku: variant.sku,
      price: variant.price,
      quantity: qty,
      subtotal: lineSubtotal,
    });
  }

  let discountAmount = 0;
  let appliedCouponCode: string | undefined;

  if (params.couponCode && params.couponCode.trim()) {
    const normalized = params.couponCode.trim().toUpperCase();
    const coupon = await Coupon.findOne({ code: normalized, isActive: true });
    if (!coupon) {
      throw new Error("Invalid or inactive coupon code.");
    }
    if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
      throw new Error("This coupon code has expired.");
    }
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      throw new Error("This coupon has reached its redemption limit.");
    }
    if (subtotal < coupon.minOrderAmount) {
      throw new Error(
        `Minimum order of ₹${coupon.minOrderAmount} required for coupon ${coupon.code}.`
      );
    }

    if (coupon.discountType === "percentage") {
      discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
      if (
        coupon.maxDiscountAmount &&
        discountAmount > coupon.maxDiscountAmount
      ) {
        discountAmount = coupon.maxDiscountAmount;
      }
    } else {
      discountAmount = Math.min(subtotal, Math.round(coupon.discountValue));
    }
    appliedCouponCode = coupon.code;
  }

  const settings = await SiteSettings.findOne({ key: "main" });
  const freeShippingThreshold = settings?.freeShippingThreshold ?? 999;
  const standardShippingCharge = settings?.standardShippingCharge ?? 79;

  const netAfterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingCharge =
    netAfterDiscount >= freeShippingThreshold || netAfterDiscount === 0
      ? 0
      : standardShippingCharge;

  const totalAmount = netAfterDiscount + shippingCharge;

  return {
    items: validatedItems,
    subtotal,
    discountAmount,
    couponCode: appliedCouponCode,
    shippingCharge,
    totalAmount,
    freeShippingThreshold,
  };
}
