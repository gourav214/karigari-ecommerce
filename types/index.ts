export type PricingModel = "fixed" | "made_to_order" | "custom_quote";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  emoji: string | null;
  is_seasonal: boolean;
  season: string | null;
  sort_order: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category_id: string | null;
  categories?: Category | null; // populated via Supabase join
  averageRating?: number; // populated separately via getRatingSummaries, not a DB column
  reviewCount?: number;
  description: string;
  pricing_model: PricingModel;
  price: number | null;
  original_price: number | null;
  images: string[];
  materials: string[];
  colors: string[];
  sizes: string[];
  care_instructions: string | null;
  features: string[];
  is_handmade: boolean;
  is_customizable: boolean;
  delivery_timeline: string;
  in_stock: boolean;
  is_featured: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  tags: string[];
  seo_title: string | null;
  seo_description: string | null;
}

export interface Review {
  id: string;
  product_id: string;
  name: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  is_verified: boolean;
  created_at: string;
}

export interface CartItemVariant {
  color?: string;
  size?: string;
}

export interface CartItem {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  variant: CartItemVariant | null;
  products?: Product; // populated via Supabase join
}

export interface Cart {
  id: string;
  session_id: string;
  cart_items: CartItem[];
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderLineItem {
  product_id: string;
  name: string;
  quantity: number;
  price: number | null;
  variant?: CartItemVariant;
}

export interface OrderAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  id: string;
  cart_id: string | null;
  items: OrderLineItem[];
  subtotal: number;
  total: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  address: OrderAddress | null;
  delivery_date: string | null;
  gift_wrap: boolean;
  special_instructions: string | null;
  whatsapp_message: string | null;
  status: OrderStatus;
  created_at: string;
}

export interface CreateOrderInput {
  sessionId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address?: OrderAddress;
  deliveryDate?: string;
  giftWrap?: boolean;
  specialInstructions?: string;
}

export interface WishlistItem {
  id: string;
  session_id: string;
  product_id: string;
  products?: Product;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  author_name: string | null;
  author_avatar: string | null;
  category: string | null;
  tags: string[];
  reading_time: number | null;
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
}
