import Link from "next/link";
import { PageLayout, PageHero } from "@/components/PageLayout";

const values = [
  {
    title: "Vendors earn their spot",
    body: "Every service is published by a verified vendor and reviewed by our team before it appears publicly. What you see is what they'll deliver.",
    icon: (
      <path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
    ),
  },
  {
    title: "Couples stay in control",
    body: "Compare, ask questions, and book directly. No hidden fees, no pressure — your celebration, your calls.",
    icon: (
      <path d="M4.26 12.26a5.98 5.98 0 1 1 8.48 8.48M4.26 5.74A5.98 5.98 0 0 1 12.74 4.26M4.26 5.74 2 8m22 8-2.26-2.26" />
    ),
  },
  {
    title: "Honest pricing",
    body: "Starting prices are shown up front by the vendor, so budgeting never starts with a phone call you're nervous to make.",
    icon: <path d="M12 8v8m-4-4h8m-9-5.66V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-1.34m4-5.66H4V8a1 1 0 0 1 1-1h3.66" />,
  },
];

const stats = [
  { value: "6", label: "service categories" },
  { value: "3", label: "vendor plan tiers" },
  { value: "100%", label: "bookings tracked in one place" },
];

export default function AboutPage() {
  return (
    <PageLayout>
      <PageHero
        badge="About Us"
        title="Planning a wedding shouldn't feel like a second job"
        subtitle="MyWedding is a marketplace that brings trusted wedding vendors and the couples they celebrate together in one place — browse services, compare prices, and book without the endless spreadsheet of emails and phone tags."
      />

      <div className="mx-auto max-w-4xl space-y-12">
        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-3xl border border-black/5 bg-white/80 p-6 text-center shadow-lg shadow-black/5 backdrop-blur-sm">
              <p className="bg-gradient-to-r from-[#D81B7E] to-[#FA4796] bg-clip-text text-4xl font-bold text-transparent">
                {stat.value}
              </p>
              <p className="mt-2 text-sm font-medium text-[#190C24]/60">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-black/5 bg-white/80 p-7 shadow-lg shadow-black/5 backdrop-blur-sm sm:p-10">
          <h2 className="text-2xl font-bold text-[#190C24]">How it works</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {[
              { step: "01", title: "Browse", body: "Explore venues, photographers, caterers, florists, attire and officiants — all with photos and starting prices." },
              { step: "02", title: "Book", body: "Request a booking from a service's page. The vendor reviews it and accepts when they can serve your date." },
              { step: "03", title: "Celebrate", body: "Track every booking in your dashboard, keep conversations in one place, and show up relaxed on the day." },
            ].map((item) => (
              <div key={item.step}>
                <p className="text-sm font-bold tracking-widest text-[#D81B7E]">{item.step}</p>
                <h3 className="mt-2 text-base font-semibold text-[#190C24]">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#190C24]/60">{item.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-center text-2xl font-bold text-[#190C24]">What we care about</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {values.map((value) => (
              <div key={value.title} className="rounded-3xl border border-black/5 bg-white/80 p-6 shadow-lg shadow-black/5 backdrop-blur-sm">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D81B7E]/10">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#D81B7E" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    {value.icon}
                  </svg>
                </div>
                <h3 className="text-base font-semibold text-[#190C24]">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#190C24]/60">{value.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 rounded-3xl bg-gradient-to-r from-[#D81B7E] to-[#FA4796] p-8 text-center shadow-lg shadow-[#D81B7E]/25 sm:p-10">
          <h2 className="text-2xl font-bold text-white">Ready to start planning?</h2>
          <p className="max-w-xl text-sm leading-relaxed text-white/85">
            Browse the catalog, run through the checklist, and reach out whenever
            you have a question — building this platform was the easy part,
            your celebration is what it&apos;s all for.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/services"
              className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#D81B7E] transition hover:bg-white/90"
            >
              Browse services
            </Link>
            <Link
              href="/checklist"
              className="rounded-full border border-white/60 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Get the checklist
            </Link>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
