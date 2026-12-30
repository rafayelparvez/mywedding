import { PageLayout, PageHero } from "@/components/PageLayout";

const assets = [
  {
    title: "Brand logotype",
    detail: "WedPlan wordmark, light and dark variants.",
    action: "press@mywedding.com",
  },
  {
    title: "Press photos",
    detail: "Platform screenshots and product imagery, high resolution.",
    action: "press@mywedding.com",
  },
  {
    title: "Fact sheet",
    detail: "Company overview, platform stats and quotes we're happy to share.",
    action: "press@mywedding.com",
  },
];

export default function PressPage() {
  return (
    <PageLayout>
      <PageHero
        badge="Press"
        title="Media & Brand Resources"
        subtitle="Journalists and partners: everything you need to write about MyWedding, with a single point of contact for anything else."
      />

      <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-3">
        {assets.map((asset) => (
          <div key={asset.title} className="rounded-3xl border border-black/5 bg-white/80 p-6 shadow-lg shadow-black/5 backdrop-blur-sm">
            <h3 className="text-base font-semibold text-[#190C24]">{asset.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#190C24]/60">{asset.detail}</p>
            <a href={`mailto:${asset.action}?subject=Media request: ${asset.title}`} className="mt-4 inline-block text-sm font-semibold text-[#D81B7E] transition hover:text-[#FA4796]">
              Request access →
            </a>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-8 max-w-4xl rounded-3xl border border-black/5 bg-white/80 p-7 shadow-lg shadow-black/5 backdrop-blur-sm sm:p-9">
        <h3 className="text-lg font-semibold text-[#190C24]">About MyWedding</h3>
        <p className="mt-3 text-sm leading-relaxed text-[#190C24]/70">
          MyWedding is a wedding planning marketplace that connects couples with
          trusted vendors for venues, photography, catering, florals, attire and
          officiants. Vendors publish their services with photos and honest
          starting prices; couples browse, compare and book through a single
          account, with every booking tracked in one dashboard.
        </p>
        <div className="mt-6 rounded-2xl bg-[#D81B7E]/6 p-5">
          <h4 className="text-sm font-semibold uppercase tracking-wider text-[#D81B7E]">Media contact</h4>
          <p className="mt-2 text-sm text-[#190C24]/70">
            Press &amp; partnerships:{" "}
            <a href="mailto:press@mywedding.com" className="font-semibold text-[#D81B7E] transition hover:text-[#FA4796]">
              press@mywedding.com
            </a>
          </p>
          <p className="mt-1.5 text-sm text-[#190C24]/70">
            General inquiries:{" "}
            <a href="mailto:hello@mywedding.com" className="font-semibold text-[#D81B7E] transition hover:text-[#FA4796]">
              hello@mywedding.com
            </a>
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
