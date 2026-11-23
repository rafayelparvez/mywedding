"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import { formatDate, formatPrice } from "@/lib/format";

interface VendorService {
  id: string;
  title: string;
  price: string;
  approved: boolean;
  active: boolean;
  createdAt: string;
}

interface BookingRequest {
  id: string;
  serviceTitle: string;
  userName?: string;
  eventDate?: string;
  createdAt: string;
}

function Stat({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#190C24]/50">
        {label}
      </p>
      <p className={`mt-2 text-3xl font-bold tracking-tight ${accent}`}>{value}</p>
    </div>
  );
}

export default function VendorDashboardPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [services, setServices] = useState<VendorService[]>([]);
  const [requests, setRequests] = useState<BookingRequest[]>([]);
  const [loading, setLoading] = useState(true);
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
      setLoading(true);
      setError(null);
      try {
        const [servicesRes, requestsRes] = await Promise.all([
          fetch("/api/vendor/services", { cache: "no-store" }),
          fetch("/api/vendor/booking-requests", { cache: "no-store" }),
        ]);
        const servicesData = await servicesRes.json();
        const requestsData = await requestsRes.json();

        if (!servicesRes.ok) throw new Error(servicesData.error || "Failed to load services");
        if (!requestsRes.ok) {
          throw new Error(requestsData.error || "Failed to load booking requests");
        }

        if (!cancelled) {
          setServices((servicesData.services ?? []) as VendorService[]);
          setRequests((requestsData.bookings ?? []) as BookingRequest[]);
        }
      } catch (err) {
        if (!cancelled) setError((err as Error).message || "Something went wrong");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [isPending, session]);

  return (
    <AccountShell
      title="Vendor dashboard"
      description="A snapshot of your listings and incoming booking activity."
    >
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading your dashboard…" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Total services" value={services.length} accent="text-[#190C24]" />
            <Stat
              label="Live listings"
              value={services.filter((s) => s.approved && s.active).length}
              accent="text-[#10B981]"
            />
            <Stat
              label="Awaiting approval"
              value={services.filter((s) => !s.approved).length}
              accent="text-[#FA4796]"
            />
            <Stat label="Pending requests" value={requests.length} accent="text-[#D81B7E]" />
          </div>

          <div className="mt-9 grid gap-6 lg:grid-cols-2">
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#190C24]">Latest requests</h2>
                <Link
                  href="/vendor/booking-requests"
                  className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D81B7E] hover:underline"
                >
                  View all
                </Link>
              </div>

              {requests.length === 0 ? (
                <EmptyState
                  title="No pending requests"
                  description="Customers will appear here as soon as they book one of your services."
                />
              ) : (
                <ul className="divide-y divide-black/5 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
                  {requests.slice(0, 4).map((request) => (
                    <li key={request.id} className="px-5 py-4">
                      <p className="text-sm font-semibold text-[#190C24]">
                        {request.serviceTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-[#190C24]/55">
                        {request.userName || "Customer"} ·{" "}
                        {request.eventDate || "No date"} ·{" "}
                        {formatDate(request.createdAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#190C24]">Your services</h2>
                <Link
                  href="/vendor/my-services"
                  className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D81B7E] hover:underline"
                >
                  Manage
                </Link>
              </div>

              {services.length === 0 ? (
                <EmptyState
                  title="No services yet"
                  description="Publish your first listing to start receiving requests."
                  action={
                    <Link
                      href="/vendor/add-service"
                      className="inline-flex items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] to-[#FA4796] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110"
                    >
                      Add a service
                    </Link>
                  }
                />
              ) : (
                <ul className="divide-y divide-black/5 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
                  {services.slice(0, 4).map((service) => (
                    <li
                      key={service.id}
                      className="flex items-center justify-between gap-3 px-5 py-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#190C24]">
                          {service.title}
                        </p>
                        <p className="text-xs text-[#190C24]/55">
                          {service.approved && service.active
                            ? "Live"
                            : service.approved
                              ? "Inactive"
                              : "Pending approval"}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[#D81B7E]">
                        {formatPrice(service.price)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </AccountShell>
  );
}
