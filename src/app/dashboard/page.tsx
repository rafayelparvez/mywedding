"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import { formatDate, statusLabel, statusStyles } from "@/lib/format";
import type { UserRole } from "@/lib/roles";

interface AdminStats {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalServices: number;
  pendingServices: number;
  totalTransactions: number;
}

interface BookingRow {
  id: string;
  serviceTitle: string;
  vendorName?: string;
  eventDate?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

interface VendorServiceRow {
  id: string;
  title: string;
  approved: boolean;
  active: boolean;
}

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

export default function DashboardPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const role = session?.user.role as UserRole | undefined;

  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [vendorServices, setVendorServices] = useState<VendorServiceRow[]>([]);
  const [vendorPending, setVendorPending] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);

      try {
        if (role === "admin") {
          const res = await fetch("/api/admin/stats", { cache: "no-store" });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Failed to load stats");
          if (!cancelled) setAdminStats(data.stats as AdminStats);
        } else if (role === "vendor") {
          const [servicesRes, requestsRes] = await Promise.all([
            fetch("/api/vendor/services", { cache: "no-store" }),
            fetch("/api/vendor/booking-requests", { cache: "no-store" }),
          ]);
          const servicesData = await servicesRes.json();
          const requestsData = await requestsRes.json();

          if (!servicesRes.ok) {
            throw new Error(servicesData.error || "Failed to load services");
          }
          if (!requestsRes.ok) {
            throw new Error(requestsData.error || "Failed to load booking requests");
          }

          if (!cancelled) {
            setVendorServices((servicesData.services ?? []) as VendorServiceRow[]);
            setVendorPending((requestsData.bookings ?? []).length);
          }
        } else {
          const res = await fetch("/api/dashboard/bookings", { cache: "no-store" });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Failed to load bookings");
          if (!cancelled) setBookings((data.bookings ?? []) as BookingRow[]);
        }
      } catch (err) {
        if (!cancelled) {
          setError((err as Error).message || "Something went wrong");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [isPending, session, role]);

  if (isPending || (isLoading && !adminStats && bookings.length === 0 && vendorServices.length === 0)) {
    return (
      <AccountShell title="Dashboard" description="Loading your workspace…">
        <LoadingState label="Loading your dashboard…" />
      </AccountShell>
    );
  }

  return (
    <AccountShell
      title={
        role === "admin"
          ? "Platform overview"
          : role === "vendor"
            ? "Vendor overview"
            : "Your wedding overview"
      }
      description={
        role === "admin"
          ? "Track users, services and booking activity across MyWedding."
          : role === "vendor"
            ? "Monitor your listings and booking requests at a glance."
            : "Follow your booking requests and keep planning your big day."
      }
    >
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Admin ------------------------------------------------------------- */}
      {role === "admin" && adminStats && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Total registered users" value={adminStats.totalUsers} />
            <StatCard label="Vendors" value={adminStats.totalVendors} accent="text-[#D81B7E]" />
            <StatCard label="Customers" value={adminStats.totalCustomers} accent="text-[#10B981]" />
            <StatCard label="Approved services" value={adminStats.totalServices} accent="text-[#10B981]" />
            <StatCard label="Pending bookings" value={adminStats.pendingServices} accent="text-[#FA4796]" />
            <StatCard label="Total bookings" value={adminStats.totalTransactions} />
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { href: "/dashboard/users", label: "Manage users", copy: "Review roles and accounts" },
              { href: "/dashboard/services", label: "Manage services", copy: "Approve vendor listings" },
              { href: "/dashboard/transactions", label: "Transactions", copy: "Inspect every booking" },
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
        </>
      )}

      {/* Vendor ------------------------------------------------------------ */}
      {role === "vendor" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total services" value={vendorServices.length} />
            <StatCard
              label="Live services"
              value={vendorServices.filter((s) => s.approved && s.active).length}
              accent="text-[#10B981]"
            />
            <StatCard
              label="Awaiting approval"
              value={vendorServices.filter((s) => !s.approved).length}
              accent="text-[#FA4796]"
            />
            <StatCard label="Pending requests" value={vendorPending} accent="text-[#D81B7E]" />
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { href: "/vendor/add-service", label: "Add a service", copy: "Publish a new listing" },
              { href: "/vendor/my-services", label: "My services", copy: "Manage your listings" },
              { href: "/vendor/booking-requests", label: "Booking requests", copy: "Accept or decline" },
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
        </>
      )}

      {/* Customer ---------------------------------------------------------- */}
      {role !== "admin" && role !== "vendor" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Total bookings" value={bookings.length} />
            <StatCard
              label="Pending"
              value={bookings.filter((b) => b.status === "pending").length}
              accent="text-[#FA4796]"
            />
            <StatCard
              label="Accepted"
              value={bookings.filter((b) => b.status === "accepted").length}
              accent="text-[#10B981]"
            />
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
              {bookings.slice(0, 5).map((booking) => (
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
                      {booking.eventDate ? ` · Event ${booking.eventDate}` : ""}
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
      )}
    </AccountShell>
  );
}
