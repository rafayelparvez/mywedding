"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/lib/auth-client";
import { api, getApiErrorMessage } from "@/lib/api-client";
import DashboardShell, { DASH_NAV } from "@/components/DashboardShell";
import { EmptyState, LoadingState } from "@/components/AccountShell";
import {
  formatDate,
  normalizeBooking,
  normalizeService,
  serviceMapFrom,
  statusLabel,
  statusStyles,
  type BookingStatus,
} from "@/lib/format";
import type { UserRole } from "@/lib/roles";

const FILTERS: Array<"all" | BookingStatus> = [
  "all",
  "pending",
  "accepted",
  "rejected",
  "cancelled",
];
type Filter = (typeof FILTERS)[number];

export default function AdminBookingsPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const role = session?.user.role as UserRole | undefined;
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  const dashboardQuery = useQuery({
    queryKey: ["dashboard", "admin"],
    enabled: Boolean(session && role === "admin"),
    queryFn: () => api.dashboards.admin(),
  });

  const rows = useMemo(() => {
    const recent = dashboardQuery.data?.recent;
    if (!recent) return [];
    const serviceMap = serviceMapFrom(recent.services.map(normalizeService));
    const userMap = new Map(
      recent.users.map((user) => [String(user.id ?? user._id ?? ""), user])
    );

    return recent.bookings.map((booking) => {
      const service = serviceMap.get(String(booking.serviceId ?? "")) ?? null;
      const customerId = String(booking.customerId ?? booking.userId ?? "");
      const customer = userMap.get(customerId) ?? null;
      const vendor = userMap.get(String(booking.vendorId ?? "")) ?? null;
      const view = normalizeBooking(booking, service, customer);
      return {
        ...view,
        vendorName:
          view.vendorName ||
          vendor?.name ||
          vendor?.email ||
          (booking.vendorId ? `Vendor ${String(booking.vendorId).slice(-6)}` : undefined),
      };
    });
  }, [dashboardQuery.data]);

  const visible = useMemo(
    () => (filter === "all" ? rows : rows.filter((booking) => booking.status === filter)),
    [rows, filter]
  );

  if (!isPending && session && role !== "admin") {
    return (
      <DashboardShell title="Bookings" description="Admin access required." nav={DASH_NAV}>
        <EmptyState
          title="Admin access required"
          description="Only administrators can view platform bookings."
        />
      </DashboardShell>
    );
  }

  const error = dashboardQuery.error
    ? getApiErrorMessage(dashboardQuery.error, "Failed to load bookings")
    : null;

  return (
    <DashboardShell
      title="Bookings"
      description="Latest booking requests across the platform. Vendors accept or decline requests for their own services."
      nav={DASH_NAV}
    >
      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="mb-5 rounded-2xl border border-black/10 bg-white px-5 py-4 text-sm text-[#190C24]/60">
        The backend currently exposes the{" "}
        <span className="font-semibold text-[#190C24]">5 most recent bookings</span>{" "}
        to admins. Full booking history and admin actions require additional backend
        routes (documented in <code className="rounded bg-black/5 px-1">README.md</code>).
      </div>

      {/* Filter tabs */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] transition ${
              filter === f
                ? "bg-[#D81B7E] text-white shadow-sm shadow-[#D81B7E]/25"
                : "border border-black/10 bg-white text-[#190C24]/55 hover:border-[#D81B7E]/30 hover:text-[#D81B7E]"
            }`}
          >
            {f === "all" ? "All" : f}
          </button>
        ))}
        <span className="ml-auto text-xs text-[#190C24]/40">
          {visible.length} of {rows.length}
        </span>
      </div>

      {isPending || (session && dashboardQuery.isPending) ? (
        <LoadingState label="Loading bookings…" />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No bookings found"
          description={
            rows.length === 0
              ? "Booking requests will appear here as couples request services."
              : "No recent bookings match this filter."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left">
              <thead className="bg-[#FDFBFC]">
                <tr className="text-[11px] uppercase tracking-[0.1em] text-[#190C24]/50">
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Service</th>
                  <th className="px-5 py-3 font-semibold">Vendor</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Event date</th>
                  <th className="px-5 py-3 font-semibold">Requested</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {visible.map((booking) => (
                  <tr key={booking.id} className="transition hover:bg-[#FDFBFC]">
                    <td className="px-5 py-3">
                      <p className="text-sm font-medium text-[#190C24]">
                        {booking.userName || "Customer"}
                      </p>
                      {booking.customerId && (
                        <p className="text-xs text-[#190C24]/45">
                          ID {booking.customerId.slice(-8)}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-sm text-[#190C24]">
                        {booking.serviceTitle || "Service"}
                      </p>
                      {booking.eventLocation && (
                        <p className="text-xs text-[#190C24]/50">{booking.eventLocation}</p>
                      )}
                      {booking.message && (
                        <p className="mt-1 max-w-xs truncate text-xs italic text-[#190C24]/45">
                          &ldquo;{booking.message}&rdquo;
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3 text-sm text-[#190C24]/60">
                      {booking.vendorName || "—"}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${statusStyles(
                          booking.status
                        )}`}
                      >
                        {statusLabel(booking.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-sm text-[#190C24]/60">
                      {booking.eventDate ? formatDate(booking.eventDate) : "—"}
                    </td>
                    <td className="px-5 py-3 text-sm text-[#190C24]/60">
                      {formatDate(booking.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
