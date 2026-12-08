import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiHelpers";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import Transaction from "@/models/Transaction";
import { getRazorpayConfig } from "@/lib/razorpay";

export async function GET() {
  try {
    await connectDB();
    await requireAdmin();

    const [
      orders,
      totalProducts,
      totalCustomers,
      lowStockProducts,
      recentTransactions,
    ] = await Promise.all([
      Order.find().sort({ createdAt: -1 }).lean(),
      Product.countDocuments({ isActive: true }),
      User.countDocuments({ role: "customer" }),
      Product.find({ "variants.stock": { $lte: 10 }, isActive: true })
        .select("name slug variants")
        .limit(10)
        .lean(),
      Transaction.find().sort({ createdAt: -1 }).limit(10).lean(),
    ]);

    const nonCancelled = orders.filter((o) => o.orderStatus !== "cancelled");
    const totalRevenue = nonCancelled.reduce((sum, o) => sum + o.totalAmount, 0);
    const paidOrders = nonCancelled.filter((o) => o.paymentStatus === "paid");
    const paidRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const avgOrderValue =
      nonCancelled.length > 0 ? Math.round(totalRevenue / nonCancelled.length) : 0;

    // Status breakdown
    const statusCounts: Record<string, number> = {
      placed: 0,
      confirmed: 0,
      packed: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const o of orders) {
      statusCounts[o.orderStatus] = (statusCounts[o.orderStatus] || 0) + 1;
    }

    // Last 7 days revenue
    const dailyMap = new Map<string, { date: string; revenue: number; orders: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, {
        date: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        revenue: 0,
        orders: 0,
      });
    }
    for (const o of nonCancelled) {
      const key = new Date(o.createdAt).toISOString().slice(0, 10);
      const bucket = dailyMap.get(key);
      if (bucket) {
        bucket.revenue += o.totalAmount;
        bucket.orders += 1;
      }
    }

    // Top products by units sold
    const productSales = new Map<
      string,
      { name: string; units: number; revenue: number }
    >();
    for (const o of nonCancelled) {
      for (const item of o.items) {
        const key = item.productId.toString();
        const curr = productSales.get(key) || {
          name: item.name,
          units: 0,
          revenue: 0,
        };
        curr.units += item.quantity;
        curr.revenue += item.subtotal;
        productSales.set(key, curr);
      }
    }

    const topProducts = Array.from(productSales.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const rzp = getRazorpayConfig();

    return NextResponse.json({
      kpis: {
        totalRevenue,
        paidRevenue,
        totalOrders: orders.length,
        avgOrderValue,
        totalProducts,
        totalCustomers,
      },
      statusCounts,
      dailySales: Array.from(dailyMap.values()),
      topProducts,
      lowStockProducts,
      recentOrders: orders.slice(0, 6),
      recentTransactions,
      razorpayStatus: {
        mode: rzp.mode,
        isConfigured: rzp.isConfigured,
        hasWebhookSecret: Boolean(rzp.webhookSecret),
      },
    });
  } catch (err) {
    return handleApiError(err, "Unable to load admin overview.");
  }
}
