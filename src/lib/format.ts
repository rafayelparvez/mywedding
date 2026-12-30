/** Shared display / normalization helpers used by the account & dashboard pages. */

import type { Service, ServiceLifecycleStatus } from "@/lib/services";
import { normalizeImages } from "@/lib/services";
import type { BookingStatus, RawBooking } from "@/lib/api-client";

/**
 * Map a service document from either shape onto the UI `Service` shape.
 *
 * The Express backend returns documents (`_id`, `serviceName`, numeric
 * `price`, `approved` + `status`), while older UI-facing shapes use `id`,
 * `title`, price string, `approved`/`active` booleans. Normalize once here so
 * every component can rely on the UI shape.
 */
export function normalizeService(raw: unknown): Service {
  const doc = (raw ?? {}) as Record<string, unknown>;

  const images = normalizeImages(doc.image, doc.images);
  const rawStatus = typeof doc.status === "string" ? doc.status : undefined;

  const approved =
    typeof doc.approved === "boolean" ? doc.approved : rawStatus === "active";

  const active =
    rawStatus === "active" || rawStatus === "pending" || rawStatus === "inactive"
      ? rawStatus === "active"
      : doc.active === true;

  const status: ServiceLifecycleStatus =
    rawStatus === "active" || rawStatus === "pending" || rawStatus === "inactive"
      ? rawStatus
      : !approved
        ? "pending"
        : active
          ? "active"
          : "inactive";

  const price =
    typeof doc.priceLabel === "string" && doc.priceLabel.trim()
      ? doc.priceLabel
      : doc.priceLabel != null
        ? String(doc.priceLabel)
        : typeof doc.price === "string"
          ? doc.price
          : doc.price != null
            ? String(doc.price)
            : "";

  return {
    id: String(doc.id ?? doc._id ?? ""),
    title: String(doc.title ?? doc.serviceName ?? ""),
    description: String(doc.description ?? ""),
    category: String(doc.category ?? ""),
    price,
    image: images[0] || (typeof doc.image === "string" ? doc.image.trim() : ""),
    images,
    approved,
    active,
    status,
    createdAt: new Date((doc.createdAt as string | number | Date) ?? Date.now()),
    vendorId: doc.vendorId != null ? String(doc.vendorId) : undefined,
    vendorName: doc.vendorName != null ? String(doc.vendorName) : undefined,
    location: doc.location != null ? String(doc.location) : undefined,
  };
}

export function formatDate(value?: string | Date | null): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatPrice(price: string | number): string {
  if (typeof price === "number") {
    return `$${price.toLocaleString()}`;
  }
  const trimmed = String(price ?? "").trim();
  if (!trimmed) return "—";
  if (trimmed.startsWith("$")) return trimmed;
  if (/^[\d,]+(\.\d+)?$/.test(trimmed)) {
    const amount = Number(trimmed.replace(/,/g, ""));
    if (Number.isFinite(amount)) {
      return `$${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
    }
  }
  return trimmed;
}

/** Format a backend amount stored in the currency's smallest unit (cents). */
export function formatCurrencyAmount(amount?: number | null, currency = "USD"): string {
  if (typeof amount !== "number" || !Number.isFinite(amount)) return "—";
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency || "USD",
    }).format(amount / 100);
  } catch {
    return `$${(amount / 100).toFixed(2)}`;
  }
}

/* -------------------------------------------------------------------------- */
/* Bookings                                                                   */
/* -------------------------------------------------------------------------- */

export type { BookingStatus };

export interface BookingView {
  id: string;
  serviceId: string;
  vendorId?: string;
  customerId?: string;
  serviceTitle: string;
  serviceImage?: string;
  vendorName?: string;
  userName?: string;
  userImage?: string;
  eventDate?: string;
  eventLocation?: string;
  message?: string;
  status: BookingStatus;
  createdAt: string;
  respondedAt?: string;
}

function normalizeBookingStatus(value: unknown): BookingStatus {
  const status = typeof value === "string" ? value.toLowerCase() : "";
  if (status === "accepted" || status === "rejected" || status === "cancelled") {
    return status;
  }
  return "pending";
}

function toIsoString(value: unknown): string | undefined {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) return typeof value === "string" ? value : undefined;
  return date.toISOString();
}

/**
 * Normalize a raw backend booking and enrich it with the related service
 * (and, when available, user) display fields.
 */
export function normalizeBooking(
  raw: RawBooking | Record<string, unknown>,
  service?: Pick<Service, "title" | "image" | "images" | "vendorName"> | null,
  user?: { name?: string | null; image?: string | null } | null
): BookingView {
  const doc = (raw ?? {}) as Record<string, unknown>;
  const rawServiceTitle = typeof doc.serviceTitle === "string" ? doc.serviceTitle : "";
  const rawServiceImage = typeof doc.serviceImage === "string" ? doc.serviceImage : "";
  const serviceImage = rawServiceImage || firstImage(service ?? null) || undefined;

  return {
    id: String(doc.id ?? doc._id ?? ""),
    serviceId: String(doc.serviceId ?? ""),
    vendorId: doc.vendorId != null ? String(doc.vendorId) : undefined,
    customerId:
      doc.customerId != null
        ? String(doc.customerId)
        : doc.userId != null
          ? String(doc.userId)
          : undefined,
    serviceTitle: rawServiceTitle || service?.title || "",
    serviceImage,
    vendorName:
      (typeof doc.vendorName === "string" && doc.vendorName) ||
      service?.vendorName ||
      undefined,
    userName:
      (typeof doc.userName === "string" && doc.userName) ||
      user?.name ||
      undefined,
    userImage:
      (typeof doc.userImage === "string" && doc.userImage) ||
      user?.image ||
      undefined,
    eventDate: doc.eventDate != null ? String(doc.eventDate) : undefined,
    eventLocation:
      (typeof doc.eventLocation === "string" && doc.eventLocation) ||
      (typeof doc.eventLocationName === "string" && doc.eventLocationName) ||
      undefined,
    message: typeof doc.message === "string" ? doc.message : undefined,
    status: normalizeBookingStatus(doc.status),
    createdAt: toIsoString(doc.createdAt) ?? new Date().toISOString(),
    respondedAt: toIsoString(doc.respondedAt),
  };
}

/** Build a map of serviceId -> normalized service for enriching bookings. */
export function serviceMapFrom(services: Service[]): Map<string, Service> {
  return new Map(services.map((service) => [service.id, service]));
}

export function statusLabel(status: BookingStatus): string {
  if (status === "accepted") return "Accepted";
  if (status === "rejected") return "Rejected";
  if (status === "cancelled") return "Cancelled";
  return "Pending";
}

export function statusStyles(status: BookingStatus): string {
  if (status === "accepted") {
    return "bg-[#10B981]/10 text-[#0F9D76] border-[#10B981]/20";
  }
  if (status === "rejected") {
    return "bg-[#F87171]/10 text-[#C0392B] border-[#F87171]/25";
  }
  if (status === "cancelled") {
    return "bg-black/5 text-[#190C24]/60 border-black/15";
  }
  return "bg-[#FA4796]/10 text-[#C2146B] border-[#FA4796]/25";
}

export function serviceStatusStyles(status: "active" | "pending" | "inactive"): string {
  if (status === "active") {
    return "bg-[#10B981]/10 text-[#0F9D76] border-[#10B981]/20";
  }
  if (status === "pending") {
    return "bg-[#FA4796]/10 text-[#C2146B] border-[#FA4796]/25";
  }
  return "bg-black/5 text-[#190C24]/60 border-black/10";
}

export function serviceLifecycleStatus(
  service: Pick<Service, "approved" | "active" | "status">
): ServiceLifecycleStatus {
  if (
    service.status === "active" ||
    service.status === "pending" ||
    service.status === "inactive"
  ) {
    return service.status;
  }
  if (!service.approved) return "pending";
  return service.active ? "active" : "inactive";
}

/**
 * Resolve the first usable image for a service or booking.
 * Accepts either a plain string or an object with `image` / `images`.
 */
export function firstImage(
  source:
    | string
    | null
    | undefined
    | { image?: string | null; images?: string[] | null }
): string | null {
  if (!source) return null;

  if (typeof source === "string") {
    const value = source.trim();
    if (!value) return null;
    // Legacy rows may contain several images joined with ", ".
    return value.split(/,\s+/)[0].trim() || null;
  }

  if (Array.isArray(source.images)) {
    const match = source.images.find(
      (image) => typeof image === "string" && image.trim().length > 0
    );
    if (match) return match.trim();
  }

  return firstImage(source.image ?? null);
}
