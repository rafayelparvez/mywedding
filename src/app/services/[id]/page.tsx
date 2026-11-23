"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import type { Service } from "@/lib/services";
import { formatPrice } from "@/lib/format";

export default function ServiceDetailPage() {
  const { id } = useParams() as { id: string };
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [service, setService] = useState<Service | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [formData, setFormData] = useState({
    eventDate: "",
    eventLocation: "",
    message: "",
  });
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    async function fetchService() {
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const res = await fetch(`${API_BASE_URL}/api/services/${id}`, {
          credentials: 'include',
        });
        const data = await res.json();
        if (!res.ok) {
          if (!cancelled) setError(data.error?.message || "Failed to load service");
          return;
        }
        if (!cancelled) setService(data as Service);
      } catch {
        if (!cancelled) setError("Failed to load service. Please try again.");
      }
    }

    fetchService();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // NOTE: no hooks below the early returns — a hook after them would change the
  // hook order as soon as `service` loads and crash the component.
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!service) return;

    setIsBooking(true);
    setBookingError(null);
    setBookingSuccess(null);

    const data = new FormData(event.currentTarget);
    const eventDate = String(data.get("eventDate") ?? "").trim();
    const eventLocation = String(data.get("eventLocation") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!eventDate) {
      setBookingError("Event date is required");
      setIsBooking(false);
      return;
    }

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

      // Get session token for authentication
      const sessionToken = await (async () => {
        try {
          const authRes = await fetch('/api/auth/get-session');
          const authData = await authRes.json();
          return authData?.session?.token;
        } catch {
          return null;
        }
      })();

      if (!sessionToken) {
        throw new Error("Authentication required. Please log in again.");
      }

      const response = await fetch(`${API_BASE_URL}/api/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${sessionToken}`,
        },
        credentials: 'include',
        body: JSON.stringify({
          serviceId: service.id,
          eventDate,
          eventLocation,
          message,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || "Failed to create booking");
      }

      setBookingSuccess(
        "Booking request sent! The vendor will review it and get back to you."
      );
      setFormData({ eventDate: "", eventLocation: "", message: "" });
    } catch (err) {
      setBookingError((err as Error).message || "Failed to create booking");
    } finally {
      setIsBooking(false);
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-24 w-64 animate-pulse rounded-2xl bg-black/5" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-24 text-center">
        <p className="text-lg text-[#190C24]/60">{error}</p>
        <Link
          href="/services"
          className="mt-4 inline-block text-sm font-semibold text-[#D81B7E] hover:underline"
        >
          Back to services
        </Link>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-24 w-64 animate-pulse rounded-2xl bg-black/5" />
      </div>
    );
  }

  const isVendorOwnService =
    session?.user.role === "vendor" && service.vendorId === session?.user.id;
  const isAdmin = session?.user.role === "admin";

  return (
    <div className="bg-[#FDFBFC] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#190C24]/60 transition hover:text-[#D81B7E]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          All services
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-5">
          {/* Gallery */}
          <div className="lg:col-span-3">
            <div className="relative h-64 w-full overflow-hidden rounded-3xl bg-[#120A18] sm:h-96">
              {service.image ? (
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-white/50">
                  {service.category}
                </div>
              )}
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]">
                {service.category}
              </span>
            </div>

            <div className="mt-6">
              <h1 className="text-3xl font-semibold tracking-tight text-[#190C24] sm:text-4xl">
                {service.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#190C24]/65">
                {service.description}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-black/10 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                    Vendor
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#190C24]">
                    {service.vendorName || "Not specified"}
                  </p>
                </div>
                <div className="rounded-2xl border border-black/10 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                    Starting price
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#D81B7E]">
                    {formatPrice(service.price)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Booking panel */}
          <div className="lg:col-span-2">
            <div className="sticky top-24 rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#190C24]/45">
                Request this service
              </p>
              <p className="mt-1 text-2xl font-bold text-[#190C24]">
                {formatPrice(service.price)}
              </p>

              {isAdmin ? (
                <p className="mt-5 rounded-xl bg-[#FDFBFC] px-4 py-3 text-sm text-[#190C24]/60">
                  Admins can&apos;t create customer bookings. Use the{" "}
                  <Link href="/dashboard/services" className="font-medium text-[#D81B7E] hover:underline">
                    service manager
                  </Link>{" "}
                  to approve or unpublish this listing.
                </p>
              ) : isVendorOwnService ? (
                <p className="mt-5 rounded-xl bg-[#FDFBFC] px-4 py-3 text-sm text-[#190C24]/60">
                  This is your own listing. Manage it from{" "}
                  <Link href="/vendor/my-services" className="font-medium text-[#D81B7E] hover:underline">
                    My services
                  </Link>
                  .
                </p>
              ) : (
                <>
                  {bookingError && (
                    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                      {bookingError}
                    </div>
                  )}
                  {bookingSuccess && (
                    <div className="mt-4 rounded-xl border border-[#10B981]/25 bg-[#10B981]/10 px-4 py-3 text-sm text-[#0F9D76]">
                      {bookingSuccess}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
                        Event date
                      </span>
                      <input
                        type="date"
                        name="eventDate"
                        required
                        value={formData.eventDate}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, eventDate: e.target.value }))
                        }
                        className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm text-[#190C24] transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
                        Location
                      </span>
                      <input
                        type="text"
                        name="eventLocation"
                        placeholder="Venue or city"
                        value={formData.eventLocation}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, eventLocation: e.target.value }))
                        }
                        className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm text-[#190C24] placeholder-[#190C24]/40 transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
                      />
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-medium text-[#190C24]">
                        Message
                      </span>
                      <textarea
                        name="message"
                        rows={3}
                        placeholder="Tell the vendor about your plans…"
                        value={formData.message}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, message: e.target.value }))
                        }
                        className="w-full rounded-xl border border-black/10 px-4 py-2.5 text-sm text-[#190C24] placeholder-[#190C24]/40 transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
                      />
                    </label>

                    <button
                      type="submit"
                      disabled={isBooking}
                      className="w-full rounded-full bg-linear-to-r from-[#D81B7E] to-[#FA4796] px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isBooking ? "Sending request…" : "Send booking request"}
                    </button>

                    <p className="text-center text-xs text-[#190C24]/45">
                      You won&apos;t be charged until the vendor accepts.
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
