import { PageLayout, PageHero } from "@/components/PageLayout";

const roles = [
  {
    title: "Full-Stack Engineer",
    team: "Engineering",
    location: "Remote",
    type: "Full-time",
    blurb: "Ship the features couples and vendors use every day — Next.js, React, TypeScript, and our booking pipeline.",
  },
  {
    title: "Product Designer",
    team: "Design",
    location: "Remote",
    type: "Full-time",
    blurb: "Keep the platform as calm as the day you're planning for: clear catalogs, frictionless booking, honest pricing.",
  },
  {
    title: "Vendor Success Manager",
    team: "Operations",
    location: "Hybrid",
    type: "Full-time",
    blurb: "Help new vendors present their services well, answer booking requests on time, and grow with the platform.",
  },
];

const benefits = [
  "Flexible hours — plan the platform around your life, not the other way round",
  "Remote-first with quarterly team meetups",
  "Learning budget and conference access",
  "Health, dental and vision coverage",
];

export default function CareersPage() {
  return (
    <PageLayout>
      <PageHero
        badge="Careers"
        title="Help us plan the world's celebrations"
        subtitle="We're a small, product-driven team building the marketplace where couples and wedding vendors meet. Here's who we're looking for next."
      />

      <div className="mx-auto max-w-4xl space-y-5">
        {roles.map((role) => (
          <div key={role.title} className="rounded-3xl border border-black/5 bg-white/80 p-6 shadow-lg shadow-black/5 backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#D81B7E]/10 sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-[#190C24]">{role.title}</h3>
                <p className="mt-1 text-sm font-medium text-[#D81B7E]">
                  {role.team} · {role.location} · {role.type}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#190C24]/60">{role.blurb}</p>
              </div>
              <a
                href="mailto:careers@mywedding.com?subject=Application: "
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D81B7E] to-[#FA4796] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110"
              >
                Apply
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <path d="M7 17 17 7M9 7h8v8" />
                </svg>
              </a>
            </div>
          </div>
        ))}

        <div className="rounded-3xl border border-black/5 bg-white/80 p-7 shadow-lg shadow-black/5 backdrop-blur-sm sm:p-9">
          <h3 className="text-lg font-semibold text-[#190C24]">Why join the team</h3>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D81B7E]/10">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#D81B7E" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </span>
                <span className="text-sm leading-relaxed text-[#190C24]/75">{benefit}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-[#190C24]/55">
            Don&apos;t see your role? Write to{" "}
            <a href="mailto:careers@mywedding.com" className="font-semibold text-[#D81B7E] transition hover:text-[#FA4796]">
              careers@mywedding.com
            </a>{" "}
            with a note about what you&apos;d like to build — we read every one.
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
