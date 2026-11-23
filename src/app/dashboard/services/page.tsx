"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import { formatDate, formatPrice } from "@/lib/format";

interface AdminService {
  id: string;
  title: string;
  category: string;
  price: string;
  image: string;
  approved: boolean;
  active: boolean;
  createdAt: string;
  vendorName?: string;
}

export default function ServicesPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [services, setServices] = useState<AdminService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    let cancelled = false;

    async function loadServices() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/admin/services", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch services");
        if (!cancelled) setServices((data.services ?? []) as AdminService[]);
      } catch (err) {
        if (!cancelled) setError((err as Error).message || "Failed to load services");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadServices();

    return () => {
      cancelled = true;
    };
  }, [isPending, session]);

  async function setApproval(service: AdminService, approved: boolean) {
    if (busyId) return;
    setBusyId(service.id);
    setError(null);

    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id,
          approved,
          active: approved ? true : service.active,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update service");
      setServices((prev) =>
        prev.map((item) =>
          item.id === service.id
            ? { ...item, approved, active: approved ? true : item.active }
            : item
        )
      );
    } catch (err) {
      setError((err as Error).message || "Failed to update service");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AccountShell
      title="Manage services"
      description="Approve vendor listings before they go live in the marketplace."
    >
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {isLoading ? (
        <LoadingState label="Loading services…" />
      ) : services.length === 0 ? (
        <EmptyState
          title="No services yet"
          description="Vendor listings will appear here for review."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const isLive = service.approved && service.active;
            return (
              <article
                key={service.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm"
              >
                <div className="relative h-36 w-full bg-[#120A18]">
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
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${
                      isLive
                        ? "bg-[#10B981]/90 text-white"
                        : service.approved
                          ? "bg-black/60 text-white"
                          : "bg-[#FA4796]/90 text-white"
                    }`}
                  >
                    {isLive ? "Live" : service.approved ? "Inactive" : "Pending"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div>
                    <h3 className="text-base font-semibold text-[#190C24]">
                      {service.title}
                    </h3>
                    <p className="text-xs text-[#190C24]/55">
                      {service.vendorName || "Unknown vendor"} ·{" "}
                      {formatDate(service.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#D81B7E]">
                      {formatPrice(service.price)}
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.1em] text-[#190C24]/45">
                      {service.category}
                    </span>
                  </div>

                  <div className="mt-auto flex items-center gap-2">
                    <Link
                      href={`/services/${service.id}`}
                      className="flex-1 rounded-xl border border-black/10 px-3 py-2 text-center text-xs font-medium text-[#190C24]/70 transition hover:border-[#D81B7E]/30 hover:text-[#D81B7E]"
                    >
                      Preview
                    </Link>
                    <button
                      type="button"
                      onClick={() => setApproval(service, !service.approved)}
                      disabled={busyId === service.id}
                      className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        service.approved
                          ? "bg-black/5 text-[#190C24]/60 hover:bg-black/10"
                          : "bg-[#10B981]/12 text-[#0F9D76] hover:bg-[#10B981]/20"
                      }`}
                    >
                      {busyId === service.id
                        ? "Saving…"
                        : service.approved
                          ? "Unpublish"
                          : "Approve"}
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
