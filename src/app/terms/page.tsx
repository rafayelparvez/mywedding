import { PageLayout, PageHero } from "@/components/PageLayout";

const sections = [
  {
    title: "The service",
    body: "MyWedding is a marketplace that connects couples with wedding service providers. We facilitate discovery and booking requests; the underlying service (venue hire, photography, catering, etc.) is contracted directly between you and the vendor.",
  },
  {
    title: "Accounts",
    body: "You are responsible for keeping your credentials safe and for the activity on your account. Only create accounts you use yourself. Vendors who publish services agree to provide accurate, current information about their offerings.",
  },
  {
    title: "Pricing & payments",
    body: "Listed prices are starting prices set by each vendor and are not a guarantee of the final quote. MyWedding does not process payments on the platform — arrangements are made between the couple and the vendor. Booking requests create no payment obligation until both parties agree on the terms.",
  },
  {
    title: "Bookings",
    body: "A booking request is pending until the vendor accepts or rejects it. While pending, the customer may cancel it. Once accepted, changes or cancellations are arranged between the customer and vendor. One active booking per service per customer.",
  },
  {
    title: "Vendor listings & plans",
    body: "New vendor services require admin approval before going public. Free-plan vendors may keep up to three active services; premium vendors are unlimited. Listing limits may change with your plan; we will notice you of material changes.",
  },
  {
    title: "Conduct",
    body: "Be honest and treat people well. Misleading pricing, fake photos, or harassment of other users will result in listing removal, account blocking, or both — at our discretion.",
  },
  {
    title: "Liability",
    body: "The platform is provided as-is. To the extent permitted by law, we are not a party to the service contract between you and a vendor and are not liable for the performance of the vendor's work. Your remedies against a vendor lie directly with the vendor.",
  },
];

export default function TermsPage() {
  return (
    <PageLayout>
      <PageHero
        badge="Legal"
        title="Terms of Service"
        subtitle="Last updated: November 2026. By creating an account or using MyWedding you agree to these terms."
      />

      <div className="mx-auto max-w-3xl">
        <ol className="space-y-5">
          {sections.map((section, index) => (
            <li key={section.title} className="rounded-3xl border border-black/5 bg-white/80 p-6 shadow-lg shadow-black/5 backdrop-blur-sm sm:p-7">
              <div className="flex items-start gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#D81B7E] to-[#FA4796] text-sm font-bold text-white">
                  {index + 1}
                </span>
                <div>
                  <h2 className="text-base font-semibold text-[#190C24]">{section.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#190C24]/70">{section.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-center text-sm text-[#190C24]/55">
          Questions about these terms? Contact{" "}
          <a href="mailto:hello@mywedding.com" className="font-semibold text-[#D81B7E] transition hover:text-[#FA4796]">
            hello@mywedding.com
          </a>
        </p>
      </div>
    </PageLayout>
  );
}
