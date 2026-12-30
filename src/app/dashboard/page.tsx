"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/lib/auth-client";
import {
  api,
  getApiErrorMessage,
  type AdminDashboard,
  type CustomerDashboard,
  type RawBooking,
  type VendorDashboard,
} from "@/lib/api-client";
import DashboardShell from "@/components/DashboardShell";
import { EmptyState, LoadingState } from "@/components/AccountShell";
import {
  formatCurrencyAmount,
  formatDate,
  normalizeBooking,
  normalizeService,
  serviceMapFrom,
  statusLabel,
  statusStyles,
  type BookingView,
} from "@/lib/format";
import type { UserRole } from "@/lib/roles";

function StatCard({
  label,
  value,
  accent = "text-[#190C24]",
  hint,
}: {
  label: string;
  value: number | string;
  accent?: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#190C24]/50">
        {label}
      </p>
      <p className={`mt-2 text-3xl font-bold tracking-tight ${accent}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-[#190C24]/50">{hint}</p>}
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
      {message}
    </div>
  );
}

export default function DashboardPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const role = session?.user.role as UserRole | undefined;

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  const adminQuery = useQuery({
    queryKey: ["dashboard", "admin"],
    enabled: Boolean(session && role === "admin"),
    queryFn: () => api.dashboards.admin(),
  });

  const vendorQuery = useQuery({
    queryKey: ["dashboard", "vendor"],
    enabled: Boolean(session && role === "vendor"),
    queryFn: async (): Promise<{
      dashboard: VendorDashboard;
      bookings: BookingView[];
    }> => {
      const [dashboard, servicesResult] = await Promise.all([
        api.dashboards.vendor(),
        api.vendor.services.list(),
      ]);
      const serviceMap = serviceMapFrom(servicesResult.services.map(normalizeService));
      return {
        dashboard,
        bookings: dashboard.recentBookings.map((booking) =>
          normalizeBooking(booking, serviceMap.get(String(booking.serviceId ?? "")) ?? null)
        ),
      };
    },
  });

  const customerQuery = useQuery({
    queryKey: ["dashboard", "customer"],
    enabled: Boolean(session && role !== "admin" && role !== "vendor"),
    queryFn: async (): Promise<{
      dashboard: CustomerDashboard;
      bookings: BookingView[];
    }> => {
      const [dashboard, servicesResult] = await Promise.all([
        api.dashboards.customer(),
        api.services.list({ limit: 100 }).catch(() => ({ services: [], total: 0 })),
      ]);
      const serviceMap = serviceMapFrom(servicesResult.services.map(normalizeService));
      return {
        dashboard,
        bookings: dashboard.recentBookings.map((booking) =>
          normalizeBooking(booking, serviceMap.get(String(booking.serviceId ?? "")) ?? null)
        ),
      };
    },
  });

  if (isPending || !session) {
    return (
      <DashboardShell title="Dashboard" description="Loading your workspace…">
        <LoadingState label="Loading your dashboard…" />
      </DashboardShell>
    );
  }

  /* ------------------------------- Admin -------------------------------- */
  if (role === "admin") {
    const dashboard: AdminDashboard | undefined = adminQuery.data;
    const stats = dashboard?.stats;
    const recentServices = dashboard?.recent.services.map(normalizeService) ?? [];
    const serviceMap = serviceMapFrom(recentServices);
    const recentUsers = new Map(
      (dashboard?.recent.users ?? []).map((user) => [
        String(user.id ?? user._id ?? ""),
        user,
      ])
    );

    return (
      <DashboardShell
        title="Platform overview"
        description="Track users, services, bookings and payments across MyWedding."
      >
        {adminQuery.error && (
          <ErrorBanner message={getApiErrorMessage(adminQuery.error, "Failed to load dashboard")} />
        )}
        {adminQuery.isPending ? (
          <LoadingState label="Loading platform statistics…" />
        ) : stats ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Total users" value={stats.totalUsers} hint={`${stats.blockedUsers} blocked`} />
              <StatCard label="Vendors" value={stats.totalVendors} accent="text-[#D81B7E]" />
              <StatCard label="Customers" value={stats.totalCustomers} accent="text-[#10B981]" />
              <StatCard
                label="Active services"
                value={stats.activeServices}
                accent="text-[#10B981]"
                hint={`${stats.pendingServiceApprovals} awaiting approval`}
              />
              <StatCard label="Total services" value={stats.totalServices} />
              <StatCard label="Total bookings" value={stats.totalBookings} />
              <StatCard label="Pending bookings" value={stats.pendingBookings} accent="text-[#FA4796]" />
              <StatCard
                label="Succeeded transactions"
                value={stats.totalTransactions}
                accent="text-[#D81B7E]"
                hint={`${stats.transactionStats.succeeded} succeeded · ${formatCurrencyAmount(
                  stats.succeededTransactionAmount,
                  stats.currency
                )} revenue`}
              />
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#190C24]">Recent bookings</h2>
                  <Link
                    href="/dashboard/bookings"
                    className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D81B7E] hover:underline"
                  >
                    View all
                  </Link>
                </div>
                {dashboard!.recent.bookings.length === 0 ? (
                  <p className="text-sm text-[#190C24]/55">No bookings yet.</p>
                ) : (
                  <ul className="divide-y divide-black/5">
                    {dashboard!.recent.bookings.map((booking: RawBooking, index) => {
                      const view = normalizeBooking(
                        booking,
                        serviceMap.get(String(booking.serviceId ?? "")) ?? null,
                        recentUsers.get(String(booking.customerId ?? ""))
                      );
                      return (
                        <li
                          key={view.id || `booking-${index}`}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#190C24]">
                              {view.serviceTitle || "Service"}
                            </p>
                            <p className="text-xs text-[#190C24]/50">
                              {view.userName || "Customer"} · {formatDate(view.createdAt)}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ${statusStyles(
                              view.status
                            )}`}
                          >
                            {statusLabel(view.status)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#190C24]">Manage</h2>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { href: "/dashboard/users", label: "Users", copy: "Roles and account status" },
                    { href: "/dashboard/services", label: "Services", copy: "Approve or publish listings" },
                    { href: "/dashboard/bookings", label: "Bookings", copy: "Recent platform bookings" },
                    { href: "/dashboard/transactions", label: "Transactions", copy: "Subscription payments" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group rounded-xl border border-black/10 p-4 transition hover:border-[#D81B7E]/30 hover:shadow-sm"
                    >
                      <p className="text-sm font-semibold text-[#190C24] group-hover:text-[#D81B7E]">
                        {item.label}
                      </p>
                      <p className="mt-1 text-xs text-[#190C24]/55">{item.copy}</p>
                    </Link>
                  ))}
                </div>
              </section>
            </div>
          </>
        ) : null}
      </DashboardShell>
    );
  }

  /* ------------------------------- Vendor ------------------------------- */
  if (role === "vendor") {
    const data = vendorQuery.data;
    const stats = data?.dashboard.stats;
    const subscription = data?.dashboard.subscription;

    return (
      <DashboardShell
        title="Vendor overview"
        description="Monitor your listings, booking requests and subscription at a glance."
      >
        {vendorQuery.error && (
          <ErrorBanner message={getApiErrorMessage(vendorQuery.error, "Failed to load dashboard")} />
        )}
        {vendorQuery.isPending ? (
          <LoadingState label="Loading your dashboard…" />
        ) : stats ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Total services" value={stats.totalServices} />
              <StatCard label="Live services" value={stats.activeServices} accent="text-[#10B981]" />
              <StatCard
                label="Awaiting approval"
                value={stats.pendingApprovalServices}
                accent="text-[#FA4796]"
              />
              <StatCard label="Pending requests" value={stats.pendingBookings} accent="text-[#D81B7E]" />
              <StatCard label="Accepted" value={stats.acceptedBookings} accent="text-[#10B981]" />
              <StatCard label="Rejected" value={stats.rejectedBookings} />
              <StatCard label="Cancelled" value={stats.cancelledBookings} />
              <StatCard
                label="Current plan"
                value={subscription?.premium ? subscription.plan : "Free"}
                accent="text-[#D81B7E]"
                hint={
                  subscription?.premium
                    ? `Renews ${formatDate(subscription.renewsAt ?? subscription.expiresAt)}`
                    : "Free plan: up to 3 active services"
                }
              />
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { href: "/vendor/add-service", label: "Add a service", copy: "Publish a new listing" },
                { href: "/vendor/my-services", label: "My services", copy: "Manage your listings" },
                { href: "/vendor/booking-requests", label: "Booking requests", copy: "Accept or decline" },
                { href: "/vendor/subscription", label: "Subscription", copy: "Plans and billing" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group rounded-2xl border border-black/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#D81B7E]/30 hover:shadow-md"
                >
                  <p className="text-sm font-semibold text-[#190C24] group-hover:text-[#D81B7E]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs text-[#190C24]/55">{item.copy}</p>
                </Link>
              ))}
            </div>

            {data?.bookings.length ? (
              <section className="mt-8 rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#190C24]">Recent booking requests</h2>
                  <Link
                    href="/vendor/booking-requests"
                    className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D81B7E] hover:underline"
                  >
                    View all
                  </Link>
                </div>
                <ul className="divide-y divide-black/5">
                  {data.bookings.map((booking) => (
                    <li key={booking.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#190C24]">
                          {booking.serviceTitle || "Service"}
                        </p>
                        <p className="text-xs text-[#190C24]/50">
                          {booking.userName || "Customer"} ·{" "}
                          {booking.eventDate ? formatDate(booking.eventDate) : "No date"} ·{" "}
                          {formatDate(booking.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ${statusStyles(
                          booking.status
                        )}`}
                      >
                        {statusLabel(booking.status)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        ) : null}
      </DashboardShell>
    );
  }

  /* ------------------------------ Customer ------------------------------ */
  const data = customerQuery.data;
  const stats = data?.dashboard.stats;
  const bookings = data?.bookings ?? [];

  return (
    <DashboardShell
      title="Your wedding overview"
      description="Follow your booking requests and keep planning your big day."
    >
      {customerQuery.error && (
        <ErrorBanner message={getApiErrorMessage(customerQuery.error, "Failed to load dashboard")} />
      )}
      {customerQuery.isPending ? (
        <LoadingState label="Loading your dashboard…" />
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard label="Total bookings" value={stats.totalBookings} />
            <StatCard label="Pending" value={stats.pendingBookings} accent="text-[#FA4796]" />
            <StatCard label="Accepted" value={stats.acceptedBookings} accent="text-[#10B981]" />
            <StatCard label="Rejected" value={stats.rejectedBookings} />
            <StatCard label="Cancelled" value={stats.cancelledBookings} />
          </div>

          <h2 className="mt-9 text-lg font-semibold text-[#190C24]">Recent requests</h2>

          {bookings.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No bookings yet"
                description="Browse the marketplace and send your first booking request."
                action={
                  <Link
                    href="/services"
                    className="inline-flex items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] to-[#FA4796] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110"
                  >
                    Browse services
                  </Link>
                }
              />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-black/5 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
              {bookings.map((booking) => (
                <li
                  key={booking.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#190C24]">
                      {booking.serviceTitle || "Service"}
                    </p>
                    <p className="mt-0.5 text-xs text-[#190C24]/55">
                      {booking.vendorName ? `${booking.vendorName} · ` : ""}
                      Requested {formatDate(booking.createdAt)}
                      {booking.eventDate ? ` · Event ${formatDate(booking.eventDate)}` : ""}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${statusStyles(
                      booking.status
                    )}`}
                  >
                    {statusLabel(booking.status)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/my-bookings"
              className="rounded-full bg-[#D81B7E]/10 px-4 py-2 text-sm font-semibold text-[#D81B7E] transition hover:bg-[#D81B7E]/20"
            >
              View all bookings
            </Link>
            <Link
              href="/profile/settings"
              className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-[#190C24]/70 transition hover:border-[#D81B7E]/30 hover:text-[#D81B7E]"
            >
              Profile settings
            </Link>
          </div>
        </>
      ) : null}
    </DashboardShell>
  );
}
