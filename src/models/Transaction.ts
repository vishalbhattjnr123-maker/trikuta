import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITransaction extends Document {
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  orderId?: mongoose.Types.ObjectId;
  orderNumber?: string;
  amount: number;
  currency: string;
  method: string;
  status: "created" | "authorized" | "captured" | "failed" | "refunded" | "cod";
  mode: "test" | "live";
  eventType: string;
  customerEmail?: string;
  errorDescription?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    razorpayOrderId: { type: String, required: true, index: true },
    razorpayPaymentId: { type: String, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
    orderNumber: { type: String },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    method: { type: String, default: "razorpay" },
    status: {
      type: String,
      enum: ["created", "authorized", "captured", "failed", "refunded", "cod"],
      default: "created",
    },
    mode: { type: String, enum: ["test", "live"], default: "test" },
    eventType: { type: String, default: "order.created" },
    customerEmail: { type: String },
    errorDescription: { type: String },
  },
  { timestamps: true }
);

const Transaction: Model<ITransaction> =
  mongoose.models.Transaction ||
  mongoose.model<ITransaction>("Transaction", TransactionSchema);

export default Transaction;
