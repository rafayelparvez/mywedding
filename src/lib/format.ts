/** Shared display helpers used by the account / dashboard pages. */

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

export type BookingStatus = "pending" | "accepted" | "rejected";

export function statusLabel(status: BookingStatus): string {
  if (status === "accepted") return "Accepted";
  if (status === "rejected") return "Rejected";
  return "Pending";
}

export function statusStyles(status: BookingStatus): string {
  if (status === "accepted") {
    return "bg-[#10B981]/10 text-[#0F9D76] border-[#10B981]/20";
  }
  if (status === "rejected") {
    return "bg-[#F87171]/10 text-[#C0392B] border-[#F87171]/25";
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

export function formatPrice(price: string): string {
  const trimmed = price.trim();
  if (!trimmed) return "—";
  return /^[\d.,]+$/.test(trimmed) ? `$${trimmed}` : trimmed;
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
