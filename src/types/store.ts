export interface CategoryDTO {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductVariantDTO {
  _id?: string;
  label: string;
  weightGrams: number;
  price: number;
  compareAtPrice?: number;
  stock: number;
  sku: string;
}

export interface ProductSpecDTO {
  label: string;
  value: string;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  category: CategoryDTO | string;
  shortDescription: string;
  description: string;
  images: string[];
  variants: ProductVariantDTO[];
  price: number;
  compareAtPrice?: number;
  ingredients: string[];
  specifications: ProductSpecDTO[];
  storageInstructions: string;
  ratingAvg: number;
  ratingCount: number;
  isBestSeller: boolean;
  isFeatured: boolean;
  isActive: boolean;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  variantLabel: string;
  variantSku: string;
  price: number;
  compareAtPrice?: number;
  quantity: number;
  maxStock: number;
}

export interface UserAddress {
  _id?: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "customer" | "admin";
  addresses?: UserAddress[];
  wishlist?: string[];
}

export interface SiteSettingsDTO {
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
  testimonials: {
    _id?: string;
    name: string;
    location: string;
    quote: string;
    rating: number;
    productTag?: string;
    isActive: boolean;
  }[];
  socialGallery: {
    _id?: string;
    image: string;
    caption: string;
    link?: string;
  }[];
}
