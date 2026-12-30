/**
 * Shared service types and pure helpers.
 *
 * Business data is now owned by the Express backend (mywedding-server); this
 * module no longer talks to MongoDB. Legacy callers still import the `Service`
 * UI shape and `normalizeImages` from here.
 */

export type ServiceLifecycleStatus = "pending" | "active" | "inactive";

/** Service interface used by the UI components. */
export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  price: string;
  image: string; // first image: hosted URL, path, or legacy data URL
  images?: string[]; // full gallery
  approved: boolean;
  active: boolean;
  status?: ServiceLifecycleStatus;
  createdAt: Date;
  vendorId?: string;
  vendorName?: string;
  location?: string;
}

/**
 * Normalize the stored image fields into a gallery.
 *
 * Data URLs contain commas (`data:image/jpeg;base64,...`), so legacy rows that
 * joined several images with `", "` must only be split on comma-followed-by-
 * whitespace. New rows store a real array in `images`.
 */
export function normalizeImages(image?: unknown, images?: unknown): string[] {
  if (Array.isArray(images)) {
    const list = images
      .filter((value): value is string => typeof value === "string")
      .map((value) => value.trim())
      .filter(Boolean);
    if (list.length > 0) return list;
  }

  if (typeof image === "string" && image.trim()) {
    return image
      .split(/,\s+/)
      .map((value) => value.trim())
      .filter(Boolean);
  }

  return [];
}

/** Parse a human price ("$2,500") into the numeric price required by the backend. */
export function parsePriceAmount(value: string): number | null {
  const cleaned = value.replace(/,/g, "").replace(/[^\d.]/g, "").trim();
  if (!cleaned || !/\d/.test(cleaned)) return null;
  const amount = Number(cleaned);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.round(amount * 100) / 100;
}

/** Service categories reflected in the UI palette */
export const SERVICE_CATEGORIES = {
  venue: "Venue",
  photography: "Photography",
  catering: "Catering",
  florist: "Florist",
  attire: "Attire",
  officiant: "Officiant",
} as const;
