"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { Service } from "@/lib/services";
import { ServicesGrid } from "@/components/ServicesGrid";
import ServicesEmptyState from "@/components/ServicesEmptyState";

type SortBy = "newest" | "price-low" | "price-high";

type Filters = {
  search: string;
  category: string;
  sort: SortBy;
};

const DEFAULT_FILTERS: Filters = {
  search: "",
  category: "all",
  sort: "newest",
};

const CATEGORY_OPTS = [
  { value: "all", label: "All Categories" },
  { value: "venue", label: "Venue" },
  { value: "photography", label: "Photography" },
  { value: "catering", label: "Catering" },
  { value: "florist", label: "Florist" },
  { value: "attire", label: "Attire" },
  { value: "officiant", label: "Officiant" },
] as const;

const SORT_OPTS = [
  { value: "newest", label: "Newest First" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
] as const;

function readFiltersFromUrl(params: { get(name: string): string | null }): Filters {
  const category = params.get("category") ?? "all";
  const sort = params.get("sort") ?? "newest";

  return {
    search: (params.get("search") ?? "").trim(),
    category: CATEGORY_OPTS.some((option) => option.value === category)
      ? category
      : "all",
    sort: SORT_OPTS.some((option) => option.value === sort)
      ? (sort as SortBy)
      : "newest",
  };
}

function ServicesContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<Filters>(() =>
    readFiltersFromUrl(searchParams)
  );
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Fetch whenever the filters change. Search is debounced; category/sort
  // apply immediately. Abort in-flight requests so stale results cannot win.
  useEffect(() => {
    const controller = new AbortController();
    const delay = filters.search ? 300 : 0;

    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const params = new URLSearchParams();

        if (filters.search) params.set('search', filters.search);
        if (filters.category !== 'all') params.set('category', filters.category);

        // Map frontend sort to backend sortBy + sortOrder
        const sortMapping = {
          'newest': { sortBy: 'createdAt', sortOrder: 'desc' },
          'price-low': { sortBy: 'price', sortOrder: 'asc' },
          'price-high': { sortBy: 'price', sortOrder: 'desc' },
        };
        const sortConfig = sortMapping[filters.sort as keyof typeof sortMapping];
        params.set('sortBy', sortConfig.sortBy);
        params.set('sortOrder', sortConfig.sortOrder);
        params.set('limit', '50');

        const res = await fetch(`${API_BASE_URL}/api/services?${params.toString()}`, {
          signal: controller.signal,
          credentials: 'include',
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error?.message || "Failed to load services");
        }

        setServices((data.services ?? []) as Service[]);
      } catch (err) {
        if (controller.signal.aborted) return;
        setServices([]);
        setError(
          err instanceof Error ? err.message : "Failed to load services"
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, delay);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [filters, reloadKey]);

  // Keep the URL shareable without adding a history entry per keystroke.
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.category !== "all") params.set("category", filters.category);
    if (filters.sort !== "newest") params.set("sort", filters.sort);

    const query = params.toString();
    window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  }, [pathname, filters]);

  const hasFilters = useMemo(
    () =>
      filters.search !== "" ||
      filters.category !== "all" ||
      filters.sort !== "newest",
    [filters]
  );

  function clearFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  return (
    <div className="relative bg-gradient-to-br from-[#FDFBFC] via-white to-[#FFF5FA] py-16 sm:py-24">
      {/* Decorative background elements */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-4 top-20 h-72 w-72 rounded-full bg-[#D81B7E]/5 blur-3xl" />
        <div className="absolute -right-4 bottom-20 h-96 w-96 rounded-full bg-[#FA4796]/5 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero header */}
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D81B7E]/20 bg-white/80 px-4 py-2 backdrop-blur-sm">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 text-[#D81B7E]"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D81B7E]">
              Discover Your Perfect Match
            </span>
          </div>

          <h1 className="mb-4 text-4xl font-bold tracking-tight text-[#190C24] sm:text-5xl lg:text-6xl">
            Wedding Services
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#190C24]/70 sm:text-lg">
            Find trusted vendors for every part of your celebration, from the
            venue to the final dance. Browse our curated collection of premium
            wedding services.
          </p>
        </div>

        {/* Search and filters card */}
        <div className="mx-auto mb-10 max-w-4xl rounded-3xl border border-black/5 bg-white/80 p-6 shadow-lg shadow-black/5 backdrop-blur-sm sm:p-8">
          <div className="mb-6">
            <label htmlFor="service-search" className="sr-only">
              Search services
            </label>
            <div className="relative">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#190C24]/40"
              >
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m15.5 15.5 4.5 4.5" />
              </svg>
              <input
                id="service-search"
                type="search"
                placeholder="Search by service name, category, or vendor…"
                value={filters.search}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    search: event.target.value,
                  }))
                }
                className="w-full rounded-2xl border-2 border-transparent bg-[#F9FAFB] py-4 pl-14 pr-6 text-sm text-[#190C24] placeholder-[#190C24]/40 shadow-sm transition focus:border-[#D81B7E] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#D81B7E]/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="service-category"
                className="mb-2 block text-sm font-semibold text-[#190C24]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mr-1.5 inline-block h-4 w-4"
                >
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                Category
              </label>
              <select
                id="service-category"
                value={filters.category}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
                className="w-full cursor-pointer rounded-xl border-2 border-transparent bg-[#F9FAFB] px-4 py-3 text-sm font-medium text-[#190C24] shadow-sm transition hover:border-[#D81B7E]/20 focus:border-[#D81B7E] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#D81B7E]/10"
              >
                {CATEGORY_OPTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="service-sort"
                className="mb-2 block text-sm font-semibold text-[#190C24]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mr-1.5 inline-block h-4 w-4"
                >
                  <path d="M12 20V4M5 11l7-7 7 7" />
                </svg>
                Sort by
              </label>
              <select
                id="service-sort"
                value={filters.sort}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    sort: event.target.value as SortBy,
                  }))
                }
                className="w-full cursor-pointer rounded-xl border-2 border-transparent bg-[#F9FAFB] px-4 py-3 text-sm font-medium text-[#190C24] shadow-sm transition hover:border-[#D81B7E]/20 focus:border-[#D81B7E] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#D81B7E]/10"
              >
                {SORT_OPTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hasFilters && (
            <div className="mt-4 flex items-center justify-between rounded-xl bg-[#D81B7E]/5 px-4 py-3">
              <p className="text-sm text-[#190C24]/70">
                {services.length} {services.length === 1 ? "service" : "services"} found
              </p>
              <button
                onClick={clearFilters}
                className="text-sm font-semibold text-[#D81B7E] transition hover:text-[#FA4796]"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        <ServicesGrid
          services={services}
          error={error}
          loading={loading}
          onRetry={() => setReloadKey((key) => key + 1)}
          emptyState={
            <ServicesEmptyState hasFilters={hasFilters} onClear={clearFilters} />
          }
        />
      </div>
    </div>
  );
}

function ServicesPageFallback() {
  return (
    <div className="bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="h-9 w-64 animate-pulse rounded-full bg-[#190C24]/10" />
        <div className="mt-4 h-4 w-full max-w-md animate-pulse rounded-full bg-[#190C24]/10" />
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-2xl border border-black/10 bg-[#190C24]/5"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<ServicesPageFallback />}>
      <ServicesContent />
    </Suspense>
  );
}
