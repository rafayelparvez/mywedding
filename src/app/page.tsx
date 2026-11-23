"use client";

import { useEffect, useState } from "react";
import { Service } from "@/lib/services";
import HeroSection from "@/components/home/HeroSection";
import FeaturedServices from "@/components/home/FeaturedServices";
import Categories from "@/components/home/Categories";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import Link from "next/link";

interface HomeState {
  services: Service[];
  error?: string;
  loading: boolean;
}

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
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const response = await fetch(`${API_BASE_URL}/api/services?limit=6&sortBy=createdAt&sortOrder=desc`, {
          credentials: 'include',
        });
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
      {/* Hero Section with animations */}
      <HeroSection />

      {/* Featured Services section */}
      <section
        aria-labelledby="services-heading"
        className="py-24 sm:py-32 bg-white"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D81B7E]/20 bg-[#D81B7E]/5 px-4 py-2">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-4 w-4 text-[#D81B7E]"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D81B7E]">
                Featured Services
              </span>
            </span>
            <h2
              id="services-heading"
              className="mt-6 text-4xl font-bold tracking-tight text-[#190C24] sm:text-5xl"
            >
              Popular Wedding Services
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-[#190C24]/70 sm:text-lg">
              Discover our handpicked selection of trusted wedding vendors
            </p>
          </div>

          <FeaturedServices
            services={state.services}
            loading={state.loading}
            error={state.error}
          />

          <div className="mt-12 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#D81B7E] bg-transparent px-8 py-4 text-base font-semibold text-[#D81B7E] transition hover:bg-[#D81B7E] hover:text-white"
            >
              View All Services
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-5 w-5"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories section */}
      <Categories />

      {/* Why Choose WedPlan section */}
      <WhyChooseUs />
    </>
  );
}