import mongoose, { Schema, Document, Model } from "mongoose";
import { IOrderAddress, IOrderItem } from "./Order";

export interface IPaymentSession extends Document {
  razorpayOrderId: string;
  receipt: string;
  user?: mongoose.Types.ObjectId;
  customerInfo: {
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress: IOrderAddress;
  billingAddress: IOrderAddress;
  items: IOrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  shippingCharge: number;
  totalAmount: number;
  currency: string;
  mode: "test" | "live";
  status: "created" | "paid" | "failed" | "expired";
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  paymentMethodDetail?: string;
  orderId?: mongoose.Types.ObjectId;
  orderNumber?: string;
  failureReason?: string;
  notes?: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSessionSchema = new Schema<IPaymentSession>(
  {
    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    receipt: { type: String, required: true },
    user: { type: Schema.Types.ObjectId, ref: "User" },
    customerInfo: {
      name: { type: String, required: true },
      email: { type: String, required: true, lowercase: true },
      phone: { type: String, required: true },
    },
    shippingAddress: { type: Schema.Types.Mixed, required: true },
    billingAddress: { type: Schema.Types.Mixed, required: true },
    items: { type: Schema.Types.Mixed, required: true },
    subtotal: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 },
    couponCode: { type: String },
    shippingCharge: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    mode: { type: String, enum: ["test", "live"], required: true },
    status: {
      type: String,
      enum: ["created", "paid", "failed", "expired"],
      default: "created",
    },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    paymentMethodDetail: { type: String },
    orderId: { type: Schema.Types.ObjectId, ref: "Order" },
    orderNumber: { type: String },
    failureReason: { type: String },
    notes: { type: String },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

const PaymentSession: Model<IPaymentSession> =
  mongoose.models.PaymentSession ||
  mongoose.model<IPaymentSession>("PaymentSession", PaymentSessionSchema);

export default PaymentSession;
