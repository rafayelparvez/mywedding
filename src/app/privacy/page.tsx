import { PageLayout, PageHero } from "@/components/PageLayout";

const sections = [
  {
    title: "What we collect",
    body: "When you create an account we store your name, email and avatar image. Couples add bookings; vendors publish services with photos, pricing and location details. Service photos you upload are hosted on our image service (ImgBB) and referenced from your service listing.",
  },
  {
    title: "How we use it",
    body: "Data is used to run the platform: authenticating sessions, showing your services and bookings in your dashboards, letting vendors publish and respond to booking requests, and letting admins review pending services. We do not sell personal data or use it for advertising.",
  },
  {
    title: "Public information",
    body: "Published services are public: title, description, category, starting price, photos and the vendor's name. Your booking history, email and profile details are not public. Blocked users can no longer publish or book while blocked.",
  },
  {
    title: "Sharing with vendors",
    body: "When you request a booking, the vendor handling it can see your name and the details of the request so they can respond and plan. That is the minimum necessary for the booking to happen.",
  },
  {
    title: "Your choices",
    body: "You can edit your profile from your settings page, cancel pending bookings, and ask us to remove your account or data by contacting support. Vendors can remove their own published services at any time.",
  },
  {
    title: "Security",
    body: "Accounts are protected with session-based authentication (Better Auth) and, optionally, Google sign-in. Images are resized before hosting. If you find a security issue, report it to hello@mywedding.com.",
  },
];

export default function PrivacyPage() {
  return (
    <PageLayout>
      <PageHero
        badge="Legal"
        title="Privacy Policy"
        subtitle="Last updated: November 2026. A short, plain-language overview of what MyWedding stores and why."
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
          Questions? Write to{" "}
          <a href="mailto:hello@mywedding.com" className="font-semibold text-[#D81B7E] transition hover:text-[#FA4796]">
            hello@mywedding.com
          </a>
        </p>
      </div>
    </PageLayout>
  );
}
