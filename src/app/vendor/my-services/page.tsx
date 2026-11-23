"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import { formatPrice, serviceStatusStyles } from "@/lib/format";

interface VendorService {
  id: string;
  title: string;
  category: string;
  price: string;
  image: string;
  approved: boolean;
  active: boolean;
}

function serviceStatus(service: VendorService): "active" | "pending" | "inactive" {
  if (!service.approved) return "pending";
  if (!service.active) return "inactive";
  return "active";
}

const statusText: Record<"active" | "pending" | "inactive", string> = {
  active: "Live",
  pending: "Pending approval",
  inactive: "Inactive",
};

export default function VendorMyServicesPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [services, setServices] = useState<VendorService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    let cancelled = false;

    async function fetchServices() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/vendor/services", { cache: "no-store" });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Failed to fetch services");
        if (!cancelled) setServices((result.services ?? []) as VendorService[]);
      } catch (err) {
        if (!cancelled) setError((err as Error).message || "Failed to fetch services");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchServices();

    return () => {
      cancelled = true;
    };
  }, [isPending, session]);

  async function handleDelete(serviceId: string) {
    if (deletingId) return;
    if (!window.confirm("Delete this service? This cannot be undone.")) return;

    setDeletingId(serviceId);
    setError(null);

    try {
      const res = await fetch(
        `/api/vendor/services?serviceId=${encodeURIComponent(serviceId)}`,
        { method: "DELETE" }
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to delete service");
      setServices((prev) => prev.filter((s) => s.id !== serviceId));
    } catch (err) {
      setError((err as Error).message || "Failed to delete service");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AccountShell
      title="My services"
      description="Manage the listings customers see in the marketplace."
      actions={
        <Link
          href="/vendor/add-service"
          className="hidden items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] to-[#FA4796] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110 sm:inline-flex"
        >
          Add service
        </Link>
      }
    >
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading your services…" />
      ) : services.length === 0 ? (
        <EmptyState
          title="No services yet"
          description="Publish your first listing to start receiving booking requests."
          action={
            <Link
              href="/vendor/add-service"
              className="inline-flex items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] to-[#FA4796] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110"
            >
              Add your first service
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const status = serviceStatus(service);
            return (
              <article
                key={service.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative h-40 w-full bg-[#120A18]">
                  {service.image ? (
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-white/50">
                      {service.category}
                    </div>
                  )}
                  <span
                    className={`absolute right-3 top-3 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${serviceStatusStyles(
                      status
                    )}`}
                  >
                    {statusText[status]}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div>
                    <h3 className="text-base font-semibold text-[#190C24]">
                      {service.title}
                    </h3>
                    <p className="text-xs uppercase tracking-[0.1em] text-[#190C24]/45">
                      {service.category}
                    </p>
                  </div>
                  <p className="text-lg font-semibold text-[#D81B7E]">
                    {formatPrice(service.price)}
                  </p>
                  <div className="mt-auto flex items-center gap-2">
                    <Link
                      href={`/services/${service.id}`}
                      className="flex-1 rounded-xl border border-black/10 px-3 py-2 text-center text-xs font-medium text-[#190C24]/70 transition hover:border-[#D81B7E]/30 hover:text-[#D81B7E]"
                    >
                      Preview
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(service.id)}
                      disabled={deletingId === service.id}
                      className="flex-1 rounded-xl border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deletingId === service.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </AccountShell>
  );
}
