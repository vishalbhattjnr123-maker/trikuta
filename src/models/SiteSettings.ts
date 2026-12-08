import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITestimonial {
  _id?: mongoose.Types.ObjectId;
  name: string;
  location: string;
  quote: string;
  rating: number;
  productTag?: string;
  isActive: boolean;
}

export interface ISocialPost {
  _id?: mongoose.Types.ObjectId;
  image: string;
  caption: string;
  link?: string;
}

export interface ISiteSettings extends Document {
  key: string;
  announcementEnabled: boolean;
  announcementText: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroPrimaryCtaText: string;
  heroSecondaryCtaText: string;
  storyTitle: string;
  storyBody: string;
  storyImage: string;
  sourcingTitle: string;
  sourcingBody: string;
  sourcingImage: string;
  freeShippingThreshold: number;
  standardShippingCharge: number;
  codEnabled: boolean;
  businessEmail: string;
  businessPhone: string;
  whatsappNumber: string;
  businessAddress: string;
  instagramUrl: string;
  facebookUrl: string;
  testimonials: ITestimonial[];
  socialGallery: ISocialPost[];
  updatedAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    name: { type: String, required: true, trim: true },
    location: { type: String, default: "", trim: true },
    quote: { type: String, required: true, trim: true },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    productTag: { type: String, default: "", trim: true },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const SocialPostSchema = new Schema<ISocialPost>(
  {
    image: { type: String, required: true },
    caption: { type: String, default: "" },
    link: { type: String, default: "" },
  },
  { _id: true }
);

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: "main", unique: true },
    announcementEnabled: { type: Boolean, default: true },
    announcementText: {
      type: String,
      default:
        "Complimentary shipping on orders above ₹999 • Freshly packed small-batch pantry staples",
    },
    heroTitle: {
      type: String,
      default: "Nature's Goodness in Every Grain.",
    },
    heroSubtitle: {
      type: String,
      default:
        "Thoughtfully cleaned, unpolished grains, heirloom pulses, raw forest honey, and cold-pressed pantry staples—crafted for everyday Indian kitchens.",
    },
    heroImage: { type: String, default: "/images/hero-trikuta.webp" },
    heroPrimaryCtaText: { type: String, default: "Shop Now" },
    heroSecondaryCtaText: { type: String, default: "Explore Products" },
    storyTitle: {
      type: String,
      default: "Rooted in patience, honest ingredients, and careful preparation.",
    },
    storyBody: {
      type: String,
      default:
        "Trikuta Naturals began with a straightforward intention: to bring unhurried, minimally processed everyday staples back to the household pantry. Every batch is cleaned, graded, and packed in small quantities with clear labelling so you know exactly what reaches your kitchen.",
    },
    storyImage: { type: String, default: "/images/story-harvest.webp" },
    sourcingTitle: {
      type: String,
      default: "Careful selection and small-batch packing.",
    },
    sourcingBody: {
      type: String,
      default:
        "Rather than rushing inventory through heavy industrial polishing, we focus on gentle cleaning, moisture-controlled storage, and food-grade packaging that preserves natural aroma, texture, and culinary character.",
    },
    sourcingImage: { type: String, default: "/images/sourcing-stone-mill.webp" },
    freeShippingThreshold: { type: Number, default: 999 },
    standardShippingCharge: { type: Number, default: 79 },
    codEnabled: { type: Boolean, default: true },
    businessEmail: { type: String, default: "care@trikutanaturals.com" },
    businessPhone: { type: String, default: "+91 191 255 0148" },
    whatsappNumber: { type: String, default: "919858000148" },
    businessAddress: {
      type: String,
      default: "Trikuta Naturals, Residency Road, Jammu, Jammu & Kashmir 180001",
    },
    instagramUrl: {
      type: String,
      default: "https://instagram.com/trikutanaturals",
    },
    facebookUrl: {
      type: String,
      default: "https://facebook.com/trikutanaturals",
    },
    testimonials: { type: [TestimonialSchema], default: [] },
    socialGallery: { type: [SocialPostSchema], default: [] },
  },
  { timestamps: true }
);

const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);

export default SiteSettings;
