export type OrderStatus = 'New' | 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';

export interface Profile {
  id: string;
  email: string;
  role: 'customer' | 'admin';
  created_at: string;
}

export interface CollectionItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  price: string | null;
  category: string;
  is_featured: boolean;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  category: string;
  created_at: string;
}

export interface OrderRecord {
  id: string;
  order_reference: string;
  customer_name: string;
  phone: string;
  email: string | null;
  outfit_category: string;
  description: string;
  fabric: string | null;
  measurements: string | null;
  completion_date: string | null;
  reference_image_url: string | null;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
}

export interface WebsiteSettingsMap {
  hero_heading: string;
  hero_description: string;
  home_intro_heading: string;
  home_intro_text: string;
  about_intro: string;
  about_who_we_are: string;
  about_what_we_do: string;
  about_approach: string;
  about_commitment: string;
  business_phone: string;
  business_whatsapp: string;
  business_email: string;
  business_address: string;
  logo_url: string;
}

export interface ConfigStatus {
  supabaseConfigured: boolean;
  serverAdminReady: boolean;
  missingVars: string[];
}
