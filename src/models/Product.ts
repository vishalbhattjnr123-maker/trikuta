import mongoose, { Schema, Document, Model } from "mongoose";

export interface IProductVariant {
  _id?: mongoose.Types.ObjectId;
  label: string;
  weightGrams: number;
  price: number;
  compareAtPrice?: number;
  stock: number;
  sku: string;
}

export interface IProductSpec {
  label: string;
  value: string;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  category: mongoose.Types.ObjectId;
  shortDescription: string;
  description: string;
  images: string[];
  variants: IProductVariant[];
  price: number;
  compareAtPrice?: number;
  ingredients: string[];
  specifications: IProductSpec[];
  storageInstructions: string;
  ratingAvg: number;
  ratingCount: number;
  isBestSeller: boolean;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const VariantSchema = new Schema<IProductVariant>(
  {
    label: { type: String, required: true, trim: true },
    weightGrams: { type: Number, default: 500 },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    stock: { type: Number, required: true, default: 0, min: 0 },
    sku: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const SpecSchema = new Schema<IProductSpec>(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    shortDescription: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    images: { type: [String], default: [] },
    variants: { type: [VariantSchema], default: [] },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },
    ingredients: { type: [String], default: [] },
    specifications: { type: [SpecSchema], default: [] },
    storageInstructions: {
      type: String,
      default:
        "Store in a cool, dry place away from direct sunlight in an airtight container.",
    },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    isBestSeller: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ProductSchema.index({ name: "text", shortDescription: "text", description: "text" });

const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

export default Product;
