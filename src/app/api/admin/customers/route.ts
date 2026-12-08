import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/apiHelpers";
import User from "@/models/User";
import Order from "@/models/Order";

export async function GET() {
  try {
    await connectDB();
    await requireAdmin();

    const [users, orderAgg] = await Promise.all([
      User.find({ role: "customer" })
        .select("-passwordHash -resetPasswordToken")
        .sort({ createdAt: -1 })
        .lean(),
      Order.aggregate([
        { $match: { orderStatus: { $ne: "cancelled" } } },
        {
          $group: {
            _id: "$customerInfo.email",
            orderCount: { $sum: 1 },
            totalSpent: { $sum: "$totalAmount" },
            lastOrderAt: { $max: "$createdAt" },
          },
        },
      ]),
    ]);

    const aggMap = new Map(orderAgg.map((a) => [a._id, a]));
    const customers = users.map((u) => {
      const stats = aggMap.get(u.email) || {
        orderCount: 0,
        totalSpent: 0,
        lastOrderAt: null,
      };
      return {
        ...u,
        orderCount: stats.orderCount,
        totalSpent: stats.totalSpent,
        lastOrderAt: stats.lastOrderAt,
      };
    });

    return NextResponse.json({ customers });
  } catch (err) {
    return handleApiError(err, "Unable to load customers.");
  }
}
