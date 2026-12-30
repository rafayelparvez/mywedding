import { PageLayout, PageHero } from "@/components/PageLayout";

type Phase = {
  label: string;
  description: string;
  tasks: string[];
};

const phases: Phase[] = [
  {
    label: "12+ months out",
    description: "Set the vision so every decision after this has a compass.",
    tasks: [
      "Set your budget and split it across venue, food, photo and other categories",
      "Draft a rough guest list — it drives the venue size",
      "Choose your wedding date and book a hold on your first-choice venue",
      "Shortlist 2–3 wedding planners and get a feel for working styles",
    ],
  },
  {
    label: "6–12 months out",
    description: "Book the vendors that book out fastest.",
    tasks: [
      "Book your venue, photographer and videographer",
      "Choose your caterer and taste menus together",
      "Reserve your florist and confirm the dress / attire order",
      "Start researching officiants and booking your trial of hair & makeup",
    ],
  },
  {
    label: "3–6 months out",
    description: "Lock the details and start the logistics that take time.",
    tasks: [
      "Send save-the-dates",
      "Finalize the music: band or DJ, and your must-play list",
      "Plan the welcome party or rehearsal dinner",
      "Confirm the timeline with your photographer and book transport",
      "Order stationery — invitations go out 6–8 weeks before the date",
    ],
  },
  {
    label: "1–3 months out",
    description: "The fine-tuning phase: headcounts, fittings, and paperwork.",
    tasks: [
      "Send invitations and start tracking RSVPs",
      "Finalize seating chart and table plan",
      "Do dress/attire fittings",
      "Order the cake and confirm any marriage license deadlines",
      "Prepare gifts and thank-you notes",
    ],
  },
  {
    label: "Week of the wedding",
    description: "Protect your energy — the plan is done, now enjoy it.",
    tasks: [
      "Give your vendors their final timelines, guest lists and headcounts",
      "Pack your kit: heels, touch-up makeup, stain pen, comfortable shoes",
      "Brief the wedding party on schedules and who handles the rings",
      "Relax — the details are in the hands of people you trusted",
    ],
  },
];

export default function ChecklistPage() {
  return (
    <PageLayout>
      <PageHero
        badge="Wedding Checklist"
        title="Your Wedding Countdown"
        subtitle="A practical, phase-by-phase checklist so nothing important slips past your big day. Work through each milestone from left to right."
      />

      <ol className="mx-auto max-w-3xl space-y-5">
        {phases.map((phase, index) => (
          <li key={phase.label}>
            <details
              open={index === 0}
              className="group rounded-3xl border border-black/5 bg-white/80 shadow-lg shadow-black/5 backdrop-blur-sm"
            >
              <summary className="flex cursor-pointer items-center gap-4 px-6 py-5 sm:px-7">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#D81B7E] to-[#FA4796] text-sm font-bold text-white shadow-md shadow-[#D81B7E]/25">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold text-[#190C24]">
                    {phase.label}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-[#190C24]/55">
                    {phase.description}
                  </span>
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 shrink-0 text-[#190C24]/40 transition duration-200 group-open:rotate-180"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <ul className="space-y-3 px-6 pb-6 pt-1 sm:px-7">
                {phase.tasks.map((task) => (
                  <li key={task} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#D81B7E]/30 bg-[#D81B7E]/8"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="#D81B7E" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3 opacity-60">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </span>
                    <span className="text-sm leading-relaxed text-[#190C24]/80">{task}</span>
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ol>
    </PageLayout>
  );
}
