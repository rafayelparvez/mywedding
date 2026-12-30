import type { ReactNode } from "react";

/**
 * Shared chrome for the public marketing/legal pages so they all read as one
 * design system: soft gradient surface, decorative blur, centered hero.
 */
export function PageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative bg-gradient-to-br from-[#FDFBFC] via-white to-[#FFF5FA] py-16 sm:py-24">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-4 top-20 h-72 w-72 rounded-full bg-[#D81B7E]/5 blur-3xl" />
        <div className="absolute -right-4 bottom-20 h-96 w-96 rounded-full bg-[#FA4796]/5 blur-3xl" />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {children}
      </div>
    </div>
  );
}

export function PageHero({
  badge,
  title,
  subtitle,
}: {
  badge: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-12 text-center sm:mb-16">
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
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06 1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#D81B7E]">
          {badge}
        </span>
      </div>
      <h1 className="mb-4 text-4xl font-bold tracking-tight text-[#190C24] sm:text-5xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#190C24]/70 sm:text-lg">
          {subtitle}
        </p>
      )}
    </div>
  );
}
