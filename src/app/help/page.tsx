import Link from "next/link";
import { PageLayout, PageHero } from "@/components/PageLayout";

const topics = [
  {
    title: "For couples",
    items: [
      "How bookings work — requests, acceptance and cancellation",
      "Comparing services and understanding starting prices",
      "Managing your account and profile settings",
    ],
  },
  {
    title: "For vendors",
    items: [
      "Publishing your first service (photos, pricing, approval)",
      "Answering booking requests from your dashboard",
      "Free vs. premium plan limits on active services",
    ],
  },
  {
    title: "Account & safety",
    items: [
      "Sign-in issues, sessions and password resets",
      "What happens when a service or user is blocked",
      "What data we store about you",
    ],
  },
];

export default function HelpPage() {
  return (
    <PageLayout>
      <PageHero
        badge="Help Center"
        title="How can we help?"
        subtitle="Pick the area that fits — most answers live in the FAQs, and the support team is one email away."
      />

      <div className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-3">
        {topics.map((topic) => (
          <div key={topic.title} className="rounded-3xl border border-black/5 bg-white/80 p-6 shadow-lg shadow-black/5 backdrop-blur-sm sm:p-7">
            <h3 className="text-base font-semibold text-[#190C24]">{topic.title}</h3>
            <ul className="mt-4 space-y-3">
              {topic.items.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#190C24]/70">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#D81B7E]/10">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#D81B7E" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-2.5">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-8 flex max-w-5xl flex-col items-center gap-5 rounded-3xl bg-gradient-to-r from-[#D81B7E] to-[#FA4796] p-8 text-center shadow-lg shadow-[#D81B7E]/25 sm:p-10">
        <h3 className="text-xl font-bold text-white">Still stuck?</h3>
        <p className="max-w-xl text-sm leading-relaxed text-white/85">
          Read the frequently asked questions, or write to the team directly —
          we answer every message within one business day.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/faq"
            className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#D81B7E] transition hover:bg-white/90"
          >
            Read the FAQs
          </Link>
          <Link
            href="/contact"
            className="rounded-full border border-white/60 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Contact support
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}
