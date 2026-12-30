"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Service } from "@/lib/services";
import { firstImage, formatPrice } from "@/lib/format";

interface ServiceCardProps {
  service: Service;
}

function ServiceCard({ service }: ServiceCardProps) {
  const title = service.title?.trim();
  const description = service.description?.trim();
  const category = service.category?.trim();
  const cover = firstImage(service);
  // `price` is a string in the UI shape but backends may return a number —
  // never call string methods on it unguarded.
  const priceText = String(service.price ?? "").trim();

  return (
    <Link
      href={`/services/${service.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#D81B7E]/30 hover:shadow-lg hover:shadow-[#D81B7E]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E]"
    >
      <div className="relative h-56 w-full overflow-hidden bg-[#120A18]">
        {cover ? (
          <Image
            src={cover}
            alt={title || "Wedding service"}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            unoptimized
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-white/50">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-7 w-7 text-white/30"
            >
              <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
              <circle cx="8.5" cy="10" r="1.5" />
              <path d="m4 17 5-4.5 3.5 3 2.5-2 5 4" />
            </svg>
            <span>{category || "Uncategorised service"}</span>
            <span className="text-xs text-white/30">No image available</span>
          </div>
        )}

        {category && (
          <span className="absolute left-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur">
            {category}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#190C24]">
          {title || "Untitled service"}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-[#190C24]/60">
          {description || (
            <span className="italic text-[#190C24]/40">
              No description provided yet.
            </span>
          )}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="text-sm font-semibold text-[#D81B7E]">
            {priceText ? formatPrice(service.price) : "Price on request"}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FA4796] transition-all duration-300 group-hover:gap-2 group-hover:text-[#C2146B]">
            View details
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
            >
              <path d="M5 12h13M13 6l6 6-6 6" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}

export function ServicesGrid({
  services,
  error,
  loading,
  onRetry,
  emptyState,
}: {
  services: Service[];
  error?: string | null;
  loading: boolean;
  onRetry?: () => void;
  emptyState?: ReactNode;
}) {
  if (loading) {
    return (
      <div
        aria-busy="true"
        aria-live="polite"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        <span className="sr-only">Loading services…</span>
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className="animate-pulse overflow-hidden rounded-2xl border border-black/10 bg-white/95"
          >
            <div className="h-56 w-full bg-[#190C24]/10" />
            <div className="space-y-3 p-5">
              <div className="h-3 w-2/3 rounded-full bg-[#190C24]/10" />
              <div className="h-3 w-full rounded-full bg-[#190C24]/10" />
              <div className="h-3 w-4/5 rounded-full bg-[#190C24]/10" />
              <div className="h-3 w-1/3 rounded-full bg-[#D81B7E]/20" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center rounded-3xl border border-dashed border-[#D81B7E]/30 bg-[#D81B7E]/[0.04] px-6 py-14 text-center"
      >
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#D81B7E]/10 text-[#D81B7E]">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
          >
            <path d="M12 8.5v5" />
            <path d="M12 17h.01" />
            <path d="M10.3 3.9 2.6 17.3A1.7 1.7 0 0 0 4.1 20h15.8a1.7 1.7 0 0 0 1.5-2.7L13.7 3.9a1.95 1.95 0 0 0-3.4 0Z" />
          </svg>
        </span>
        <h3 className="mt-5 text-lg font-semibold text-[#190C24]">
          We couldn&apos;t load the services
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#190C24]/60">
          Something went wrong while fetching wedding services. Please try again
          in a moment.
        </p>
        <p className="mt-3 rounded-full bg-[#190C24]/5 px-3 py-1 text-xs text-[#190C24]/50">
          Details: {error}
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] via-[#E93A92] to-[#FA4796] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#D81B7E]/25 transition duration-300 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FA4796]"
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  if (services.length === 0) {
    if (emptyState) return <>{emptyState}</>;

    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed border-[#190C24]/15 bg-[#190C24]/[0.02] px-6 py-14 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#D81B7E]/10 text-[#D81B7E]">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
          >
            <path d="M4 9.5h16" />
            <path d="M6 9.5V19a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19V9.5" />
            <path d="M9 9.5V6.8A2.8 2.8 0 0 1 12 4a2.8 2.8 0 0 1 3 2.8v2.7" />
          </svg>
        </span>
        <h3 className="mt-5 text-lg font-semibold text-[#190C24]">
          No services listed yet
        </h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#190C24]/60">
          Vendors haven&apos;t published any services so far. New listings will
          appear here as soon as they&apos;re approved.
        </p>
        <Link
          href="/register"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full border border-[#D81B7E]/30 px-6 py-3 text-sm font-semibold text-[#D81B7E] transition duration-300 hover:border-[#D81B7E]/60 hover:bg-[#D81B7E]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FA4796]"
        >
          List your service
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {services.map((service, index) => (
        <ServiceCard key={service.id || `service-${index}`} service={service} />
      ))}
    </div>
  );
}
