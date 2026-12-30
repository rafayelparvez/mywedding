import Link from "next/link";
import { PageLayout, PageHero } from "@/components/PageLayout";

const channels = [
  {
    title: "Email",
    detail: "hello@mywedding.com",
    note: "We answer within one business day.",
    href: "mailto:hello@mywedding.com",
    icon: <path d="M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm0 1 8 6 8-6" />,
  },
  {
    title: "Phone",
    detail: "+1 (555) 123-4567",
    note: "Monday – Friday, 9:00 AM – 6:00 PM.",
    href: "tel:+15551234567",
    icon: <path d="M4 5a2 2 0 0 1 2-2h2.5l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L15 12l4 1.5V16a2 2 0 0 1-2 2A13 13 0 0 1 4 5z" />,
  },
  {
    title: "Support",
    detail: "Help Center & FAQs",
    note: "Most questions are answered here, around the clock.",
    href: "/help",
    internal: true,
    icon: <path d="M12 3a9 9 0 1 0 9 9h-2.5a6.5 6.5 0 1 1-6.5-6.5V3zM12 12v4m0-8v.5" />,
  },
];

export default function ContactPage() {
  return (
    <PageLayout>
      <PageHero
        badge="Contact"
        title="We'd love to hear from you"
        subtitle="Questions about a booking, a vendor listing, or the platform itself — reach out any way you like. Vendors can also register directly to start publishing services."
      />

      <div className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {channels.map((channel) => (
          <div key={channel.title} className="flex flex-col rounded-3xl border border-black/5 bg-white/80 p-6 shadow-lg shadow-black/5 backdrop-blur-sm">
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D81B7E]/10">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#D81B7E" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                {channel.icon}
              </svg>
            </div>
            <h3 className="text-base font-semibold text-[#190C24]">{channel.title}</h3>
            <p className="mt-1 text-sm font-medium text-[#D81B7E]">{channel.detail}</p>
            <p className="mt-1.5 text-sm text-[#190C24]/55">{channel.note}</p>
            {channel.href && (
              <span className="mt-auto pt-4">
                {"internal" in channel && channel.internal ? (
                  <Link href={channel.href} className="text-sm font-semibold text-[#D81B7E] transition hover:text-[#FA4796]">
                    Open {channel.title.toLowerCase()} →
                  </Link>
                ) : (
                  <a href={channel.href} className="text-sm font-semibold text-[#D81B7E] transition hover:text-[#FA4796]">
                    {channel.title === "Phone" ? "Call now →" : "Write to us →"}
                  </a>
                )}
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="mx-auto mt-8 grid max-w-5xl gap-5 sm:grid-cols-2">
        <div className="rounded-3xl border border-black/5 bg-white/80 p-6 shadow-lg shadow-black/5 backdrop-blur-sm">
          <h3 className="text-base font-semibold text-[#190C24]">Are you a vendor?</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#190C24]/60">
            Create a vendor account, publish your services with photos and
            pricing, and start receiving booking requests. Free-plan vendors can
            list up to three active services.
          </p>
          <Link
            href="/register"
            className="mt-4 inline-block rounded-full bg-gradient-to-r from-[#D81B7E] to-[#FA4796] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110"
          >
            Register as a vendor
          </Link>
        </div>
        <div className="rounded-3xl border border-black/5 bg-white/80 p-6 shadow-lg shadow-black/5 backdrop-blur-sm">
          <h3 className="text-base font-semibold text-[#190C24]">Looking for a service?</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#190C24]/60">
            The fastest way to compare venues, photography, catering, florists,
            attire and officiants is the public catalog — filter by category and
            sort by price.
          </p>
          <Link
            href="/services"
            className="mt-4 inline-block rounded-full border-2 border-[#D81B7E]/30 bg-[#D81B7E]/5 px-5 py-2.5 text-sm font-semibold text-[#D81B7E] transition hover:bg-[#D81B7E]/10"
          >
            Browse services
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}
