"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import { formatDate, statusLabel, statusStyles } from "@/lib/format";

interface Booking {
  id: string;
  serviceTitle: string;
  serviceImage?: string;
  vendorName?: string;
  eventDate?: string;
  eventLocation?: string;
  message?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

export default function MyBookingsPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    let cancelled = false;

    async function fetchBookings() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/dashboard/bookings", { cache: "no-store" });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Failed to fetch bookings");
        if (!cancelled) setBookings((result.bookings ?? []) as Booking[]);
      } catch (err) {
        if (!cancelled) setError((err as Error).message || "Failed to fetch bookings");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchBookings();

    return () => {
      cancelled = true;
    };
  }, [isPending, session]);

  async function handleCancel(bookingId: string) {
    if (cancellingId) return;
    if (!window.confirm("Cancel this booking request?")) return;

    setCancellingId(bookingId);
    setError(null);

    try {
      const res = await fetch(
        `/api/dashboard/bookings?bookingId=${encodeURIComponent(bookingId)}`,
        { method: "DELETE" }
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to cancel booking");
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    } catch (err) {
      setError((err as Error).message || "Failed to cancel booking");
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <AccountShell
      title="My bookings"
      description="Every request you've sent to a vendor, with its latest status."
    >
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading your bookings…" />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          description="Your booking requests will appear here once you contact a vendor."
          action={
            <Link
              href="/services"
              className="inline-flex items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] to-[#FA4796] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110"
            >
              Browse services
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {bookings.map((booking) => (
            <article
              key={booking.id}
              className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="relative h-40 w-full bg-[#120A18]">
                {booking.serviceImage ? (
                  <Image
                    src={booking.serviceImage}
                    alt={booking.serviceTitle}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-white/50">
                    {booking.serviceTitle}
                  </div>
                )}
                <span
                  className={`absolute right-3 top-3 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${statusStyles(
                    booking.status
                  )}`}
                >
                  {statusLabel(booking.status)}
                </span>
              </div>

              <div className="space-y-4 p-5">
                <div>
                  <h3 className="text-base font-semibold text-[#190C24]">
                    {booking.serviceTitle || "Service"}
                  </h3>
                  <p className="text-xs text-[#190C24]/55">
                    {booking.vendorName || "Vendor"} · Requested{" "}
                    {formatDate(booking.createdAt)}
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                      Event date
                    </dt>
                    <dd className="mt-0.5 text-[#190C24]">
                      {booking.eventDate || "Not specified"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                      Location
                    </dt>
                    <dd className="mt-0.5 text-[#190C24]">
                      {booking.eventLocation || "Not specified"}
                    </dd>
                  </div>
                </dl>

                {booking.message && (
                  <p className="rounded-xl bg-[#FDFBFC] px-3 py-2 text-sm text-[#190C24]/70">
                    {booking.message}
                  </p>
                )}

                {booking.status === "pending" && (
                  <button
                    type="button"
                    onClick={() => handleCancel(booking.id)}
                    disabled={cancellingId === booking.id}
                    className="w-full rounded-xl border border-[#D81B7E]/30 px-4 py-2 text-sm font-medium text-[#D81B7E] transition hover:bg-[#D81B7E]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {cancellingId === booking.id ? "Cancelling…" : "Cancel request"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </AccountShell>
  );
}
