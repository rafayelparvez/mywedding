"use client";

import Banner from "@/components/Banner";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Service } from "@/lib/services";
import { ServicesGrid } from "@/components/ServicesGrid";

interface HomeState {
  services: Service[];
  error?: string;
  loading: boolean;
}

const whyChooseFeatures = [
  {
    title: "Vetted",
    copy: "Every service is thoroughly reviewed and approved before it goes live.",
    icon: (
      <>
        <path d="M12 3 4.75 5.9v5.35c0 4.2 3.02 7.94 7.25 9.4 4.23-1.46 7.25-5.2 7.25-9.4V5.9L12 3Z" />
        <path d="m8.9 11.9 2.15 2.15 4.05-4.25" />
      </>
    ),
  },
  {
    title: "Verified",
    copy: "Real vendors with verified portfolios, reviews, and contact details.",
    icon: (
      <>
        <path d="m12 3 2.1 1.53 2.6-.16.8 2.48 2.1 1.53-.8 2.48.8 2.48-2.1 1.53-.8 2.48-2.6-.16L12 21l-2.1-1.53-2.6.16-.8-2.48-2.1-1.53.8-2.48-.8-2.48 2.1-1.53.8-2.48 2.6.16L12 3Z" />
        <path d="m9.1 12.1 1.9 1.9 3.9-4" />
      </>
    ),
  },
  {
    title: "Supported",
    copy: "Dedicated help from first shortlist to day-of coordination.",
    icon: (
      <>
        <path d="M4.5 13.5v-1.5a7.5 7.5 0 0 1 15 0v1.5" />
        <path d="M4.5 13.5h1.9a1.1 1.1 0 0 1 1.1 1.1v3.3a1.1 1.1 0 0 1-1.1 1.1H5.6A1.1 1.1 0 0 1 4.5 17.9v-4.4Z" />
        <path d="M19.5 13.5h-1.9a1.1 1.1 0 0 0-1.1 1.1v3.3a1.1 1.1 0 0 0 1.1 1.1h.8a1.1 1.1 0 0 0 1.1-1.1v-4.4Z" />
        <path d="M18.4 19v.4a2.6 2.6 0 0 1-2.6 2.6H13" />
      </>
    ),
  },
  {
    title: "Flexible",
    copy: "Plans and packages tailored to every budget, style, and venue.",
    icon: (
      <>
        <path d="M5 7h9M18 7h1M5 12h3M12 12h7M5 17h11" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="10" cy="12" r="2" />
        <circle cx="18" cy="17" r="2" />
      </>
    ),
  },
];

export default function Home() {
  const [state, setState] = useState<HomeState>({
    services: [],
    loading: true,
  });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/services");
        if (!response.ok) throw new Error("Network error");
        const data = await response.json();
        if (cancelled) return;
        setState({
          services: data.services || [],
          error: undefined,
          loading: false,
        });
      } catch (err) {
        if (cancelled) return;
        setState({
          services: [],
          error: err instanceof Error ? err.message : "Failed to load services",
          loading: false,
        });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function retryServices() {
    setState((current) => ({ ...current, loading: true, error: undefined }));
    setReloadKey((key) => key + 1);
  }

  return (
    <>
      <Banner />
      {/* Services section */}
      <section
        aria-labelledby="services-heading"
        className="py-24 sm:py-32 bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2
            id="services-heading"
            className="mb-10 text-3xl sm:text-4xl font-semibold text-[#190C24] text-center sm:text-left"
          >
            Featured Wedding Services
          </h2>

          <ServicesGrid
            services={state.services}
            error={state.error}
            loading={state.loading}
            onRetry={retryServices}
          />
        </div>
      </section>

      {/* Why Choose MyWedding section */}
      <section
        aria-labelledby="choose-heading"
        className="relative isolate overflow-hidden bg-[#120A18] py-24 sm:py-32"
      >
        {/* Decorative backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(216,27,126,0.18),transparent_65%)]" />
          <div className="absolute -left-32 top-1/4 h-80 w-80 rounded-full bg-[#D81B7E]/10 blur-3xl" />
          <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[#FA4796]/10 blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
          <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/15 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/90 backdrop-blur">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FA4796]"
              />
              The MyWedding Difference
            </span>

            <h2
              id="choose-heading"
              className="mt-5 text-balance text-3xl font-semibold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]"
            >
              Why Choose{" "}
              <span className="bg-linear-to-r from-[#FA4796] via-[#F06AAE] to-[#FFB3D9] bg-clip-text text-transparent">
                MyWedding?
              </span>
            </h2>

            <p className="mt-4 text-pretty text-sm leading-relaxed text-white/65 sm:text-base lg:text-lg">
              Your dream wedding deserves the best. We carefully vet every vendor
              so quality, reliability, and an unforgettable experience are never
              left to chance.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {whyChooseFeatures.map((feature, index) => (
              <div
                key={feature.title}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-[#FA4796]/40 hover:bg-white/[0.07] hover:shadow-[0_20px_50px_-20px_rgba(216,27,126,0.6)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute -right-10 -top-10 h-24 w-24 rounded-full bg-[#D81B7E]/20 blur-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-5 top-5 text-xs font-semibold tracking-[0.2em] text-white/20"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#FA4796]/30 bg-linear-to-br from-[#D81B7E]/35 to-[#FA4796]/10 text-[#FFB3D9] transition-colors duration-300 group-hover:border-[#FA4796]/60 group-hover:text-white">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                  >
                    {feature.icon}
                  </svg>
                </span>

                <h3 className="mt-5 text-sm font-semibold uppercase tracking-[0.16em] text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">
                  {feature.copy}
                </p>

                <span
                  aria-hidden="true"
                  className="mt-5 block h-px w-full bg-linear-to-r from-[#FA4796]/60 via-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center gap-5 border-t border-white/10 pt-8 text-center sm:flex-row sm:justify-between sm:text-left">
            <p className="text-sm text-white/55">
              Ready to plan with confidence? Discover vendors who match your style
              and budget.
            </p>
            <Link
              href="/services"
              className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#D81B7E] via-[#E93A92] to-[#FA4796] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#D81B7E]/25 transition duration-300 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FA4796]"
            >
              Explore Services
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
              >
                <path d="M5 12h13M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}