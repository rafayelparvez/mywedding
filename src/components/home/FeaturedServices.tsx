"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Service } from "@/lib/services";
import { formatPrice } from "@/lib/format";

interface FeaturedServicesProps {
  services: Service[];
  loading: boolean;
  error?: string;
}

const cardVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.5,
      ease: [0.25, 0.1, 0.25, 1] as const
    }
  })
};

export default function FeaturedServices({ services, loading, error }: FeaturedServicesProps) {
  const featured = services.slice(0, 6);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[4/3] rounded-2xl bg-[#190C24]/10" />
            <div className="mt-4 h-6 w-3/4 rounded bg-[#190C24]/10" />
            <div className="mt-2 h-4 w-1/2 rounded bg-[#190C24]/10" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <p className="text-red-800">{error}</p>
      </div>
    );
  }

  if (featured.length === 0) {
    return (
      <div className="rounded-2xl border border-black/10 bg-[#FDFBFC] p-12 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#D81B7E]/10">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-8 w-8 text-[#D81B7E]"
          >
            <path d="M20 7h-9M14 17H5M17 3v18M7 3v18" />
          </svg>
        </div>
        <h3 className="mb-2 text-lg font-semibold text-[#190C24]">No Services Yet</h3>
        <p className="text-sm text-[#190C24]/60">Check back soon for featured services.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {featured.map((service, index) => (
        <motion.div
          key={service.id}
          custom={index}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={cardVariants}
        >
          <Link
            href={`/services/${service.id}`}
            className="group block"
          >
            <motion.div
              whileHover={{ y: -8 }}
              transition={{ duration: 0.3 }}
              className="relative overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-shadow hover:shadow-xl hover:shadow-[#D81B7E]/10"
            >
              {/* Image */}
              <div className="relative aspect-[4/3] overflow-hidden bg-[#120A18]">
                {service.image ? (
                  <Image
                    src={service.image}
                    alt={service.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <span className="text-sm text-white/50">{service.category}</span>
                  </div>
                )}

                {/* Category badge */}
                <div className="absolute left-3 top-3">
                  <span className="inline-block rounded-full bg-white/95 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#190C24] backdrop-blur-sm">
                    {service.category}
                  </span>
                </div>

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              </div>

              {/* Content */}
              <div className="p-5">
                <h3 className="mb-2 text-lg font-semibold text-[#190C24] transition-colors group-hover:text-[#D81B7E]">
                  {service.title}
                </h3>

                <p className="mb-3 line-clamp-2 text-sm text-[#190C24]/60">
                  {service.description}
                </p>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[#190C24]/50">Starting at</p>
                    <p className="text-lg font-bold text-[#D81B7E]">
                      {formatPrice(service.price)}
                    </p>
                  </div>

                  {service.vendorName && (
                    <div className="text-right">
                      <p className="text-xs text-[#190C24]/50">By</p>
                      <p className="text-sm font-medium text-[#190C24]">
                        {service.vendorName}
                      </p>
                    </div>
                  )}
                </div>

                {/* View Details Button */}
                <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-4">
                  <span className="text-sm font-medium text-[#D81B7E] transition-colors group-hover:text-[#FA4796]">
                    View Details
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5 text-[#D81B7E] transition-transform group-hover:translate-x-1"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </motion.div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}