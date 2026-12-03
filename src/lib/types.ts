// Shared domain types for Gaaba Sport.

export type ColorOption = { name: string; hex: string };
export type Spec = { label: string; value: string };
export type BundleItem = { product_id: number; quantity: number };

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  image: string;
  sort_order: number;
  is_active: number;
  is_featured: number;
  product_count?: number;
}

export interface Product {
  id: number;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  description: string;
  category_id: number | null;
  category_name?: string | null;
  category_slug?: string | null;
  price: number;
  sale_price: number | null;
  images: string[];
  sizes: string[];
  colors: ColorOption[];
  stock: number;
  is_active: number;
  is_featured: number;
  is_new: number;
  badge: string;
  specs: Spec[];
  delivery_note: string;
  rating_avg: number;
  rating_count: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Bundle {
  id: number;
  slug: string;
  name: string;
  level: string;
  discipline: string;
  description: string;
  image: string;
  items: BundleItem[];
  bundle_price: number;
  compare_at_price: number;
  is_active: number;
  is_featured: number;
  sort_order: number;
}

export interface BundleWithProducts extends Bundle {
  products: { product: Product; quantity: number }[];
  savings: number;
}

export interface Catalog {
  id: number;
  slug: string;
  title: string;
  description: string;
  file_path: string;
  file_name: string;
  file_size: number;
  page_count: number;
  cover_image: string;
  version: string;
  filter: string;
  source: string;
  is_featured: number;
  is_active: number;
  published_at: string;
  download_count: number;
  sort_order: number;
  created_at: string;
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  cover_image: string;
  category: string;
  author: string;
  read_time: string;
  is_published: number;
  published_at: string;
  created_at: string;
}

export interface Review {
  id: number;
  product_id: number | null;
  product_name?: string;
  product_slug?: string;
  customer_name: string;
  customer_email: string;
  rating: number;
  title: string;
  body: string;
  is_approved: number;
  is_featured: number;
  created_at: string;
}

export interface ShowcaseItem {
  id: number;
  type: 'fighter' | 'trainer' | 'gym' | 'event' | 'sponsor' | string;
  name: string;
  role_title: string;
  location: string;
  description: string;
  image: string;
  link: string;
  stats: Spec[];
  event_date: string;
  is_active: number;
  is_featured: number;
  sort_order: number;
}

export interface Faq {
  id: number;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
  is_active: number;
}

export interface Policy {
  id: number;
  slug: string;
  title: string;
  content: string;
  is_active: number;
  sort_order: number;
}

export interface Banner {
  id: number;
  placement: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  cta_text: string;
  cta_link: string;
  cta2_text: string;
  cta2_link: string;
  badge: string;
  is_active: number;
  sort_order: number;
}

export interface Campaign {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  image: string;
  cta_text: string;
  cta_link: string;
  discount_code: string;
  placement: string;
  starts_at: string;
  ends_at: string;
  is_active: number;
  sort_order: number;
}

export interface Discount {
  id: number;
  code: string;
  description: string;
  type: 'percent' | 'fixed';
  value: number;
  min_order: number;
  max_uses: number;
  used_count: number;
  starts_at: string;
  expires_at: string;
  is_active: number;
}

export interface KitLevel {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  sort_order: number;
  is_active: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  bundle_id: number | null;
  name: string;
  sku: string;
  variant: string;
  image: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: number;
  order_number: string;
  access_token: string;
  customer_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: {
    address: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
  shipping_method: string;
  shipping_cost: number;
  subtotal: number;
  discount_code: string;
  discount_amount: number;
  tax: number;
  total: number;
  payment_method: string;
  payment_status: string;
  status: OrderStatus;
  notes: string;
  tracking_number: string;
  carrier: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  notes: string;
  is_active: number;
  last_login_at: string | null;
  created_at: string;
  order_count?: number;
  total_spent?: number;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: number;
  last_login_at: string | null;
  created_at: string;
}

export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  link: string;
  is_read: number;
  created_at: string;
}

export interface CartLine {
  key: string;
  type: 'product' | 'bundle';
  productId?: number;
  bundleId?: number;
  slug?: string;
  name: string;
  image: string;
  variant: string;
  unitPrice: number;
  quantity: number;
}
