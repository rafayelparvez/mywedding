"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const categories = [
  {
    name: "Photography & Videography",
    slug: "photography",
    icon: "📸",
    color: "from-pink-500 to-rose-500",
    description: "Capture your precious moments"
  },
  {
    name: "Wedding Venues",
    slug: "venue",
    icon: "🏰",
    color: "from-purple-500 to-pink-500",
    description: "Find your perfect location"
  },
  {
    name: "Decoration & Florist",
    slug: "florist",
    icon: "💐",
    color: "from-rose-500 to-pink-500",
    description: "Beautiful floral arrangements"
  },
  {
    name: "Catering Services",
    slug: "catering",
    icon: "🍽️",
    color: "from-orange-500 to-rose-500",
    description: "Delicious food for your guests"
  },
  {
    name: "Makeup & Styling",
    slug: "makeup",
    icon: "💄",
    color: "from-pink-500 to-fuchsia-500",
    description: "Look stunning on your day"
  },
  {
    name: "Wedding Fashion",
    slug: "attire",
    icon: "👗",
    color: "from-violet-500 to-purple-500",
    description: "Perfect outfits for everyone"
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.1, 0.25, 1] as const
    }
  }
};

export default function Categories() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#FDFBFC] via-white to-[#FFF5FA] py-24 sm:py-32">
      {/* Decorative elements */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-4 top-1/4 h-72 w-72 rounded-full bg-[#D81B7E]/5 blur-3xl" />
        <div className="absolute -right-4 bottom-1/4 h-96 w-96 rounded-full bg-[#FA4796]/5 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D81B7E]/20 bg-white/80 px-4 py-2 backdrop-blur-sm">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="h-4 w-4 text-[#D81B7E]"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D81B7E]">
              Service Categories
            </span>
          </span>

          <h2 className="mt-6 text-4xl font-bold tracking-tight text-[#190C24] sm:text-5xl">
            Explore by{" "}
            <span className="bg-gradient-to-r from-[#D81B7E] to-[#FA4796] bg-clip-text text-transparent">
              Category
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#190C24]/70 sm:text-lg">
            From venues to vendors, find everything you need for your perfect wedding day.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {categories.map((category, index) => (
            <motion.div
              key={category.slug}
              variants={itemVariants}
              custom={index}
            >
              <Link
                href={`/services?category=${category.slug}`}
                className="group block"
              >
                <motion.div
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.3 }}
                  className="relative overflow-hidden rounded-3xl border border-black/10 bg-white p-8 shadow-sm transition-all hover:border-[#D81B7E]/30 hover:shadow-xl hover:shadow-[#D81B7E]/10"
                >
                  {/* Background gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 transition-opacity duration-500 group-hover:opacity-5`} />

                  {/* Icon */}
                  <div className="relative mb-6">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.3 }}
                      className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D81B7E]/10 to-[#FA4796]/10 text-5xl transition-transform"
                    >
                      {category.icon}
                    </motion.div>
                  </div>

                  {/* Content */}
                  <h3 className="mb-2 text-xl font-bold text-[#190C24] transition-colors group-hover:text-[#D81B7E]">
                    {category.name}
                  </h3>
                  <p className="mb-4 text-sm text-[#190C24]/60">
                    {category.description}
                  </p>

                  {/* Arrow */}
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#D81B7E]">
                    <span>Explore</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </div>

                  {/* Decorative corner */}
                  <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br from-[#D81B7E]/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        {/* View all button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
          className="mt-12 text-center"
        >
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
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}