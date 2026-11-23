"use client";

import Link from "next/link";

/**
 * Friendly empty state for the public services catalogue. Used both when the
 * marketplace has no listings and when the current search/filter set has no
 * matches.
 */
export default function ServicesEmptyState({
  hasFilters,
  onClear,
}: {
  hasFilters: boolean;
  onClear: () => void;
}) {
  return (
    <div
      role="status"
      className="relative isolate overflow-hidden rounded-3xl border border-dashed border-[#D81B7E]/25 bg-[#D81B7E]/[0.04] px-6 py-14 text-center sm:px-12 sm:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -left-16 top-0 h-48 w-48 rounded-full bg-[#D81B7E]/10 blur-3xl" />
        <div className="absolute -right-12 bottom-0 h-52 w-52 rounded-full bg-[#FA4796]/10 blur-3xl" />
      </div>

      <span className="mx-auto grid h-20 w-20 place-items-center rounded-[1.75rem] bg-linear-to-br from-[#D81B7E] via-[#E93A92] to-[#FA4796] text-white shadow-lg shadow-[#D81B7E]/25">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-9 w-9"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 4.5 4.5" />
          <path d="M10.5 7.5c-.65-.75-1.85-.75-2.45 0-.63.8-.4 1.85.35 2.5l2.1 1.75 2.1-1.75c.75-.65.98-1.7.35-2.5-.6-.75-1.8-.75-2.45 0Z" />
        </svg>
      </span>

      <h3 className="mx-auto mt-6 max-w-xl text-xl font-semibold tracking-tight text-[#190C24] sm:text-2xl">
        {hasFilters ? "No services match your search" : "No services available yet"}
      </h3>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#190C24]/60 sm:text-base">
        {hasFilters
          ? "Try a different keyword, category, or sort order. Your next favourite wedding vendor is still out there."
          : "New vendor listings appear here as soon as they are approved. Check back soon, or be the first to share what you offer."}
      </p>

      <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {hasFilters ? (
          <>
            <button
              type="button"
              onClick={onClear}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] via-[#E93A92] to-[#FA4796] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#D81B7E]/25 transition duration-300 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FA4796] sm:w-auto"
            >
              Clear filters
            </button>
            <Link
              href="/register"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-[#D81B7E]/30 px-6 py-3 text-sm font-semibold text-[#D81B7E] transition duration-300 hover:border-[#D81B7E]/60 hover:bg-[#D81B7E]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FA4796] sm:w-auto"
            >
              List your service
            </Link>
          </>
        ) : (
          <>
            <Link
              href="/register"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] via-[#E93A92] to-[#FA4796] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#D81B7E]/25 transition duration-300 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FA4796] sm:w-auto"
            >
              List your service
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-[#D81B7E]/30 px-6 py-3 text-sm font-semibold text-[#D81B7E] transition duration-300 hover:border-[#D81B7E]/60 hover:bg-[#D81B7E]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FA4796] sm:w-auto"
            >
              Back to home
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
