"use client";

import { motion, type Variants } from "framer-motion";

const features = [
  {
    title: "Vetted Vendors",
    description: "Every service is thoroughly reviewed and approved by our team before it goes live. Only the best make it to our platform.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3 4.75 5.9v5.35c0 4.2 3.02 7.94 7.25 9.4 4.23-1.46 7.25-5.2 7.25-9.4V5.9L12 3Z" />
        <path d="m8.9 11.9 2.15 2.15 4.05-4.25" />
      </svg>
    ),
  },
  {
    title: "Verified Portfolios",
    description: "Real vendors with verified portfolios, genuine reviews, and transparent contact details you can trust.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3 2.1 1.53 2.6-.16.8 2.48 2.1 1.53-.8 2.48.8 2.48-2.1 1.53-.8 2.48-2.6-.16L12 21l-2.1-1.53-2.6.16-.8-2.48-2.1-1.53.8-2.48-.8-2.48 2.1-1.53.8-2.48 2.6.16L12 3Z" />
        <path d="m9.1 12.1 1.9 1.9 3.9-4" />
      </svg>
    ),
  },
  {
    title: "24/7 Support",
    description: "Dedicated support team ready to help you from planning to execution. We're here whenever you need us.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.5 13.5v-1.5a7.5 7.5 0 0 1 15 0v1.5" />
        <path d="M4.5 13.5h1.9a1.1 1.1 0 0 1 1.1 1.1v3.3a1.1 1.1 0 0 1-1.1 1.1H5.6A1.1 1.1 0 0 1 4.5 17.9v-4.4Z" />
        <path d="M19.5 13.5h-1.9a1.1 1.1 0 0 0-1.1 1.1v3.3a1.1 1.1 0 0 0 1.1 1.1h.8a1.1 1.1 0 0 0 1.1-1.1v-4.4Z" />
      </svg>
    ),
  },
  {
    title: "Flexible Packages",
    description: "Plans and packages tailored to every budget, style, and venue. Find options that work perfectly for you.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 7h9M18 7h1M5 12h3M12 12h7M5 17h11" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="10" cy="12" r="2" />
        <circle cx="18" cy="17" r="2" />
      </svg>
    ),
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut"
    }
  }
};

export default function WhyChooseUs() {
  return (
    <section className="relative isolate overflow-hidden bg-[#120A18] py-24 sm:py-32">
      {/* Decorative backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(216,27,126,0.18),transparent_65%)]" />
        <div className="absolute -left-32 top-1/4 h-80 w-80 rounded-full bg-[#D81B7E]/10 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[#FA4796]/10 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/90 backdrop-blur">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FA4796]"
            />
            The WedPlan Difference
          </span>

          <h2 className="mt-5 text-balance text-3xl font-semibold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
            Why Choose{" "}
            <span className="bg-gradient-to-r from-[#FA4796] via-[#F06AAE] to-[#FFB3D9] bg-clip-text text-transparent">
              WedPlan?
            </span>
          </h2>

          <p className="mt-4 text-pretty text-sm leading-relaxed text-white/65 sm:text-base lg:text-lg">
            Your dream wedding deserves the best. We carefully vet every vendor
            so quality, reliability, and an unforgettable experience are never
            left to chance.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              custom={index}
              whileHover={{ y: -8 }}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition duration-300 hover:border-[#FA4796]/40 hover:bg-white/[0.07] hover:shadow-[0_20px_50px_-20px_rgba(216,27,126,0.6)]"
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

              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#FA4796]/30 bg-gradient-to-br from-[#D81B7E]/35 to-[#FA4796]/10 text-[#FFB3D9] transition-colors duration-300 group-hover:border-[#FA4796]/60 group-hover:text-white">
                <div className="h-5 w-5">
                  {feature.icon}
                </div>
              </span>

              <h3 className="mt-5 text-sm font-semibold uppercase tracking-widest text-white">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                {feature.description}
              </p>

              <span
                aria-hidden="true"
                className="mt-5 block h-px w-full bg-gradient-to-r from-[#FA4796]/60 via-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}