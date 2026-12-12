import { CollectionItem, GalleryItem, WebsiteSettingsMap } from '../types/database';

export const OFFICIAL_LOGO_PATH = '/assets/aistudio/width_447_b8f70dc7.png';
export const WHATSAPP_NUMBER_DIGITS = '2349161387064';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER_DIGITS}`;

export const HERO_IMAGE_PATH = '/src/assets/images/hero_senator_royal_1797029358544.jpg';
export const INTRO_IMAGE_PATH = '/src/assets/images/collection_senator_classic_1797029359055.jpg';

export const COLLECTION_CATEGORIES = [
  'Senator Wears',
  'Agbada',
  'Kaftan',
  'Isi Agu',
  'Native Two-Piece',
  'Corporate Wear',
  "Men's Traditional Wear",
  'Wedding Outfits',
  'Custom-Made Designs',
] as const;

export const GALLERY_CATEGORIES = [
  'Senator',
  'Agbada',
  'Kaftan',
  'Traditional',
  'Corporate',
  'Special Occasions',
] as const;

export const DEFAULT_SETTINGS: WebsiteSettingsMap = {
  hero_heading: 'STYLE THAT SPEAKS. ELEGANCE THAT LASTS.',
  hero_description:
    'Discover exceptional African fashion and beautifully tailored outfits designed to make every moment memorable.',
  home_intro_heading: 'Welcome to Victor Fashion Empire',
  home_intro_text:
    "At Victor Fashion Empire, we believe every outfit tells a story. We specialize in creating stylish native wears and men's clothing that combine traditional craftsmanship with contemporary fashion. From everyday elegance to special occasions, we bring your fashion ideas to life.",
  about_intro:
    "Victor Fashion Empire is a fashion and tailoring brand dedicated to creating stylish native wears and men's clothing. We combine traditional Nigerian fashion with modern design ideas to create outfits that reflect confidence, personality and elegance.",
  about_who_we_are:
    "Victor Fashion Empire is a Nigerian fashion and tailoring brand specializing in the design and production of traditional Nigerian native wears and modern men's clothing. Every piece is crafted to reflect confidence, poise, and refined taste.",
  about_what_we_do:
    'We operate a physical tailoring atelier alongside bespoke online customer orders, creating custom-made outfits across Senator wears, Agbada, Kaftan, Isi Agu, Native Two-Piece, Wedding Outfits, and Corporate Wear.',
  about_approach:
    'We unite traditional Nigerian tailoring heritage with clean contemporary silhouettes, carefully matched fabrics, and structured finishes so every garment feels natural and commanding.',
  about_commitment:
    'Every stitch is guided by patience, accurate measurements, and respect for detail—delivering garments built to fit impeccably and endure across seasons.',
  business_phone: '+234 916 138 7064',
  business_whatsapp: '+234 916 138 7064',
  business_email: 'Richervictor862@gmail.com',
  business_address: 'No. 15 Chizzy Plaza, Tempsite, Along UNIZIK Junction.',
  logo_url: OFFICIAL_LOGO_PATH,
};

export const DEFAULT_COLLECTIONS: CollectionItem[] = [
  {
    id: 'default-senator',
    name: 'Senator Wears',
    slug: 'senator-wears',
    description:
      'Sharp, tailored two-piece Senator outfits crafted with clean plackets, crisp collars, and refined cuff detailing.',
    image_url: '/src/assets/images/collection_senator_classic_1797029359055.jpg',
    price: null,
    category: 'Senator Wears',
    is_featured: true,
    is_active: true,
    display_order: 1,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'default-agbada',
    name: 'Agbada',
    slug: 'agbada',
    description:
      'Grand three-piece ceremonial robes featuring rich embroidery and dignified drape for landmark occasions.',
    image_url: '/src/assets/images/collection_agbada_luxury_1797029359219.jpg',
    price: null,
    category: 'Agbada',
    is_featured: true,
    is_active: true,
    display_order: 2,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'default-kaftan',
    name: 'Kaftan',
    slug: 'kaftan',
    description:
      'Breathable, tailored Kaftans combining intricate neckline embroidery with effortless modern comfort.',
    image_url: '/src/assets/images/collection_kaftan_ivory_1797029360773.jpg',
    price: null,
    category: 'Kaftan',
    is_featured: true,
    is_active: true,
    display_order: 3,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'default-isi-agu',
    name: 'Isi Agu',
    slug: 'isi-agu',
    description:
      'Authentic Igbo traditional velvet and woven attire tailored for chieftaincy titles, cultural ceremonies, and weddings.',
    image_url: '/src/assets/images/collection_isi_agu_heritage_1797029359806.jpg',
    price: null,
    category: 'Isi Agu',
    is_featured: true,
    is_active: true,
    display_order: 4,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'default-native-two-piece',
    name: 'Native Two-Piece',
    slug: 'native-two-piece',
    description:
      'Versatile native trousers and tunics tailored for clean lines, effortless poise, and relaxed sophistication.',
    image_url: '/src/assets/images/hero_senator_royal_1797029358544.jpg',
    price: null,
    category: 'Native Two-Piece',
    is_featured: true,
    is_active: true,
    display_order: 5,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'default-corporate',
    name: 'Corporate Wear',
    slug: 'corporate-wear',
    description:
      'Structured double-breasted and single-breasted suits, tailored trousers, and crisp shirts built for modern executives.',
    image_url: '/src/assets/images/collection_corporate_bespoke_1797029360120.jpg',
    price: null,
    category: 'Corporate Wear',
    is_featured: true,
    is_active: true,
    display_order: 6,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'default-traditional',
    name: 'Traditional Outfits',
    slug: 'traditional-outfits',
    description:
      'Classic Nigerian heritage ensembles tailored with cultural authenticity, balanced proportion, and clean hand-finishing.',
    image_url: '/assets/aistudio/J_suis_dans_mes_d_lires_12fbd9a5.jpeg',
    price: null,
    category: "Men's Traditional Wear",
    is_featured: true,
    is_active: true,
    display_order: 7,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'default-wedding',
    name: 'Wedding Outfits',
    slug: 'wedding-outfits',
    description:
      'Coordinated groom and groomsmen ensembles crafted to bring elegance and harmony to wedding celebrations.',
    image_url: null,
    price: null,
    category: 'Wedding Outfits',
    is_featured: false,
    is_active: true,
    display_order: 8,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'default-custom',
    name: 'Custom Designs',
    slug: 'custom-designs',
    description:
      'One-of-a-kind outfits brought to life from your personal design inspiration, chosen fabric, and exact measurements.',
    image_url: '/assets/aistudio/981714418792160817_9f9b9ade.jpeg',
    price: null,
    category: 'Custom-Made Designs',
    is_featured: true,
    is_active: true,
    display_order: 9,
    created_at: '',
    updated_at: '',
  },
];

// Six distinct editorial lookbook photographs (zero repeated images across the gallery)
export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Royal Blue Senator Ensemble',
    description: 'Studio editorial concept showcasing sharp Senator tailoring with minimalist gold placket trim.',
    image_url: '/src/assets/images/hero_senator_royal_1797029358544.jpg',
    category: 'Senator',
    created_at: '2026-01-10T10:00:00Z',
  },
  {
    id: 'gal-2',
    title: 'Ceremonial Royal Agbada',
    description: 'Editorial study in deep royal blue Agbada drapery with metallic gold embroidery.',
    image_url: '/src/assets/images/collection_agbada_luxury_1797029359219.jpg',
    category: 'Agbada',
    created_at: '2026-01-11T10:00:00Z',
  },
  {
    id: 'gal-3',
    title: 'Ivory Geometric Kaftan',
    description: 'Warm ivory-cream Kaftan featuring royal blue and gold neckline embroidery.',
    image_url: '/src/assets/images/collection_kaftan_ivory_1797029360773.jpg',
    category: 'Kaftan',
    created_at: '2026-01-12T10:00:00Z',
  },
  {
    id: 'gal-4',
    title: 'Heritage Velvet Isi Agu',
    description: 'Traditional Igbo black velvet Isi Agu styled with gold motifs and tailored trousers.',
    image_url: '/src/assets/images/collection_isi_agu_heritage_1797029359806.jpg',
    category: 'Traditional',
    created_at: '2026-01-13T10:00:00Z',
  },
  {
    id: 'gal-5',
    title: 'Bespoke Double-Breasted Suit',
    description: 'Atelier editorial portrait in deep navy wool tailored for corporate distinction.',
    image_url: '/src/assets/images/collection_corporate_bespoke_1797029360120.jpg',
    category: 'Corporate',
    created_at: '2026-01-14T10:00:00Z',
  },
  {
    id: 'gal-6',
    title: 'Charcoal Tailored Senator',
    description: 'Sleek charcoal-navy two-piece attire with hidden placket and subtle gold pocket chain.',
    image_url: '/src/assets/images/collection_senator_classic_1797029359055.jpg',
    category: 'Special Occasions',
    created_at: '2026-01-15T10:00:00Z',
  },
];

export function buildWhatsAppLink(message?: string, phoneDigits = WHATSAPP_NUMBER_DIGITS): string {
  const cleanDigits = phoneDigits.replace(/[^0-9]/g, '') || WHATSAPP_NUMBER_DIGITS;
  if (!message) return `https://wa.me/${cleanDigits}`;
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function formatPhoneHref(phone: string): string {
  const cleaned = phone.replace(/[^+\d]/g, '');
  return `tel:${cleaned || '+2349161387064'}`;
}

export function isSafeUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
