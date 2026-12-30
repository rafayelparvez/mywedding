"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { api, getApiErrorMessage } from "@/lib/api-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  formatDate,
  normalizeBooking,
  normalizeService,
  statusLabel,
  statusStyles,
  type BookingView,
} from "@/lib/format";
import type { Service } from "@/lib/services";

export default function MyBookingsPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [cancelTarget, setCancelTarget] = useState<BookingView | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  const bookingsQuery = useQuery({
    queryKey: ["bookings", "customer", session?.user.id],
    enabled: Boolean(session),
    queryFn: async (): Promise<BookingView[]> => {
      const { bookings } = await api.bookings.list();
      const serviceIds = Array.from(
        new Set(bookings.map((booking) => String(booking.serviceId ?? "")).filter(Boolean))
      );
      const entries = await Promise.all(
        serviceIds.map(async (serviceId) => {
          try {
            const raw = await api.services.get(serviceId);
            return [serviceId, normalizeService(raw)] as const;
          } catch {
            return [serviceId, null] as const;
          }
        })
      );
      const serviceMap = new Map<string, Service>(
        entries.filter((entry): entry is readonly [string, Service] => entry[1] !== null)
      );
      return bookings
        .map((booking) =>
          normalizeBooking(booking, serviceMap.get(String(booking.serviceId ?? "")) ?? null)
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => api.bookings.cancel(bookingId),
    onSuccess: async () => {
      toast.success("Booking request cancelled.");
      setCancelTarget(null);
      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Failed to cancel booking"));
    },
  });

  const bookings = useMemo(() => bookingsQuery.data ?? [], [bookingsQuery.data]);
  const error = bookingsQuery.error
    ? getApiErrorMessage(bookingsQuery.error, "Failed to fetch bookings")
    : null;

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

      {bookingsQuery.isPending && session ? (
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
                    alt={booking.serviceTitle || "Service"}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-white/50">
                    {booking.serviceTitle || "Service"}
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
                      {booking.eventDate ? formatDate(booking.eventDate) : "Not specified"}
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
                    onClick={() => setCancelTarget(booking)}
                    disabled={cancelMutation.isPending}
                    className="w-full rounded-xl border border-[#D81B7E]/30 px-4 py-2 text-sm font-medium text-[#D81B7E] transition hover:bg-[#D81B7E]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Cancel request
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={cancelTarget !== null}
        title="Cancel this booking request?"
        description="The vendor will no longer see this pending request. You can send a new request later."
        confirmLabel="Cancel request"
        cancelLabel="Keep request"
        variant="danger"
        loading={cancelMutation.isPending}
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) cancelMutation.mutate(cancelTarget.id);
        }}
      />
    </AccountShell>
  );
}
