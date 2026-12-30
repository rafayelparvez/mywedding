"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageLayout, PageHero } from "@/components/PageLayout";
import type { Service } from "@/lib/services";
import { api, getApiErrorMessage } from "@/lib/api-client";
import { normalizeService } from "@/lib/format";

type VendorGroup = {
  key: string;
  name: string;
  services: Service[];
  categories: string[];
  locations: string[];
};

function vendorKey(service: Service): string {
  if (service.vendorName?.trim()) return `name:${service.vendorName.trim()}`;
  if (service.vendorId) return `id:${service.vendorId}`;
  return "independent";
}

function vendorDisplayName(service: Service): string {
  if (service.vendorName?.trim()) return service.vendorName.trim();
  if (service.vendorId) return `Vendor ${service.vendorId.slice(-6)}`;
  return "Independent Vendor";
}

function groupByVendor(services: Service[]): VendorGroup[] {
  const groups = new Map<string, VendorGroup>();

  for (const service of services) {
    const key = vendorKey(service);
    const group = groups.get(key) ?? {
      key,
      name: vendorDisplayName(service),
      services: [],
      categories: [],
      locations: [],
    };
    group.services.push(service);
    if (service.category && !group.categories.includes(service.category)) {
      group.categories.push(service.category);
    }
    const location = service.location?.trim();
    if (location && !group.locations.includes(location)) {
      group.locations.push(location);
    }
    groups.set(key, group);
  }

  return Array.from(groups.values()).sort(
    (a, b) => b.services.length - a.services.length || a.name.localeCompare(b.name)
  );
}

function VendorCard({ vendor }: { vendor: VendorGroup }) {
  const priceRange = useMemo(() => {
    const values = vendor.services
      .map((service) => Number(String(service.price).replace(/[^\d.]/g, "")))
      .filter((value) => Number.isFinite(value) && value > 0);
    if (values.length === 0) return null;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const format = (value: number) => value.toLocaleString("en-US");
    return min === max
      ? `from $${format(min)}`
      : `$${format(min)} – $${format(max)}`;
  }, [vendor.services]);

  const initial = vendor.name.trim().charAt(0).toUpperCase() || "V";

  return (
    <div className="flex flex-col rounded-3xl border border-black/5 bg-white/80 p-6 shadow-lg shadow-black/5 backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#D81B7E]/10 sm:p-7">
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D81B7E] to-[#FA4796] text-xl font-bold text-white shadow-md shadow-[#D81B7E]/25">
          {initial}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold text-[#190C24]">{vendor.name}</h3>
          <p className="mt-0.5 text-sm text-[#190C24]/55">
            {vendor.services.length} {vendor.services.length === 1 ? "service" : "services"}
            {vendor.locations.length > 0 && ` · ${vendor.locations.join(", ")}`}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {vendor.categories.map((category) => (
          <span
            key={category}
            className="rounded-full bg-[#D81B7E]/10 px-3 py-1 text-xs font-semibold text-[#D81B7E]"
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between gap-4 border-t border-black/5 pt-5">
        <p className="text-sm">
          <span className="text-[13px] text-[#190C24]/55">Starting</span>
          <span className="ml-2 text-lg font-bold text-[#190C24]">
            {priceRange ?? "—"}
          </span>
        </p>
        <Link
          href={`/services?search=${encodeURIComponent(vendor.name.replace(/^Vendor /, ""))}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D81B7E] to-[#FA4796] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E]"
        >
          View services
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
    </div>
  );
}

export default function VendorsPage() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["services", "vendors"],
    queryFn: async () => {
      const result = await api.services.list({ limit: 100 });
      return result.services.map(normalizeService);
    },
  });

  const vendors = useMemo(() => groupByVendor(data ?? []), [data]);
  const errorMessage = error
    ? getApiErrorMessage(error, "Failed to load vendors")
    : null;

  return (
    <PageLayout>
      <PageHero
        badge="Meet the Vendors"
        title="Wedding Vendors"
        subtitle="Every vendor on MyWedding publishes their services so you can compare, ask questions, and book with confidence. Here's who's currently offering services on the platform."
      />

      {isPending ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div key={index} className="h-56 animate-pulse rounded-3xl border border-black/10 bg-[#190C24]/5" />
          ))}
        </div>
      ) : errorMessage ? (
        <div className="mx-auto max-w-lg rounded-3xl border border-red-200 bg-red-50/60 p-8 text-center">
          <p className="text-sm font-medium text-red-800">{errorMessage}</p>
          <button
            onClick={() => refetch()}
            className="mt-4 rounded-full bg-[#D81B7E] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
          >
            Try again
          </button>
        </div>
      ) : vendors.length === 0 ? (
        <div className="mx-auto max-w-lg rounded-3xl border border-black/5 bg-white/80 p-10 text-center shadow-lg shadow-black/5 backdrop-blur-sm">
          <h3 className="text-lg font-semibold text-[#190C24]">No vendors yet</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#190C24]/60">
            Vendor listings appear here as soon as they publish services on the
            platform. Check back soon.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {vendors.map((vendor) => (
            <VendorCard key={vendor.key} vendor={vendor} />
          ))}
        </div>
      )}
    </PageLayout>
  );
}
