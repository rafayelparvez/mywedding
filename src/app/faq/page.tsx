import Link from "next/link";
import { PageLayout, PageHero } from "@/components/PageLayout";

const faqs = [
  {
    question: "How do bookings work on MyWedding?",
    answer:
      "On a service page you request a booking; the vendor then accepts or rejects it. While a booking is pending you can cancel it, and once the vendor accepts it, it moves into your My Bookings list where you can track its status.",
  },
  {
    question: "What does a starting price mean?",
    answer:
      "Every service lists its starting price — the minimum a vendor charges for that offering. The final quote may be higher depending on your date, guest count or extras, so confirm details with the vendor after booking.",
  },
  {
    question: "How do vendors get approved?",
    answer:
      "When a vendor publishes a service it starts as pending and is invisible to the public. A MyWedding admin reviews it, and once approved and activated it appears in the catalog. Vendors can see the status of their listings in their dashboard.",
  },
  {
    question: "Can a free vendor list more than three services?",
    answer:
      "Free-plan vendors can have up to three active (approved) services at a time; premium vendors have no limit. Upgrading from your subscription page removes the cap.",
  },
  {
    question: "Can I book the same service twice?",
    answer:
      "No — one active booking per service per customer. If your first booking was rejected by the vendor, you're welcome to book again.",
  },
  {
    question: "Can I cancel a booking?",
    answer:
      "While a booking is still pending you can cancel it from your My Bookings page — that removes the request entirely. After the vendor accepts it, contact the vendor directly to arrange cancellation.",
  },
  {
    question: "I'm a vendor — where do my service photos go?",
    answer:
      "Photos you add when publishing a service are uploaded to our image host (ImgBB) and linked to the service. Keep them clear and well-lit; the first photo becomes the service's cover in the catalog.",
  },
  {
    question: "What happens to my account data?",
    answer:
      "We store only what the platform needs: your profile, your bookings and, for vendors, your published services. See the Privacy Policy for the full details.",
  },
];

export default function FaqPage() {
  return (
    <PageLayout>
      <PageHero
        badge="FAQs"
        title="Frequently Asked Questions"
        subtitle="Quick answers to the things couples and vendors ask most. Can't find yours? The Help Center and contact page are a click away."
      />

      <div className="mx-auto max-w-3xl space-y-4">
        {faqs.map((faq) => (
          <details key={faq.question} className="group rounded-3xl border border-black/5 bg-white/80 shadow-lg shadow-black/5 backdrop-blur-sm">
            <summary className="flex cursor-pointer items-center justify-between gap-4 px-6 py-5 sm:px-7">
              <span className="text-base font-semibold text-[#190C24] group-open:text-[#D81B7E]">
                {faq.question}
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D81B7E]/8 text-[#D81B7E] transition duration-200 group-open:rotate-45">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="h-4 w-4">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </summary>
            <p className="px-6 pb-6 text-sm leading-relaxed text-[#190C24]/70 sm:px-7">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>

      <div className="mx-auto mt-10 max-w-3xl rounded-3xl bg-gradient-to-r from-[#D81B7E] to-[#FA4796] p-7 text-center shadow-lg shadow-[#D81B7E]/25 sm:p-8">
        <h3 className="text-lg font-bold text-white">Didn&apos;t find your answer?</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-white/85">
          Our support team replies to every message within one business day.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/help"
            className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#D81B7E] transition hover:bg-white/90"
          >
            Open Help Center
          </Link>
          <Link
            href="/contact"
            className="rounded-full border border-white/60 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Contact us
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}
