import type { PageCopy } from "@/lib/page-copy";

export interface PublicService {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  price: number;
  categoryName: string;
  imageUrl: string | null;
  staffIds: string[];
}

export interface PublicStaff {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  colorCode: string;
  bio: string | null;
  specialties: string | null;
  serviceIds: string[];
}

export interface PublicTestimonial {
  id: string;
  authorName: string;
  quote: string;
  rating: number;
}

export interface BusinessHourItem {
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
}

export interface BookingTenant {
  slug: string;
  name: string;
  currency: string;
  timezone: string;
  address: string | null;
  whatsappNumber: string | null;
}

export interface PublicDay {
  dateKey: string;
  isClosed: boolean;
  count: number;
  firstSlot: string | null;
}

/** Campos públicos del negocio que necesitan las secciones de la página. */
export interface PublicTenant {
  slug: string;
  name: string;
  tagline: string | null;
  story: string | null;
  description: string | null;
  address: string | null;
  phone: string | null;
  currency: string;
  timezone: string;
  logoUrl: string | null;
  coverImageUrl: string | null;
  instagram: string | null;
  whatsappNumber: string | null;
  minLeadTimeMinutes: number;
}

/** Datos ya calculados por la página pública y consumidos por `PageRenderer`. */
export interface PageRenderContext {
  vertical: string;
  copy: PageCopy;
  tenant: PublicTenant;
  services: PublicService[];
  staff: PublicStaff[];
  testimonials: PublicTestimonial[];
  categories: string[];
  averageRating: number | null;
  featured: PublicTestimonial | null;
  businessHours: BusinessHourItem[];
  todayHours: BusinessHourItem | null;
  isOpenNow: boolean;
  waHref: string | null;
  phone: string | null;
  instagramHref: string | null;
  instagramHandle: string | null;
  mapHref: string | null;
  isPreview: boolean;
}
