import Image from "next/image";
import type { ReactNode } from "react";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
  size?: "md" | "lg";
};

const highlights = [
  "Trusted vendors and stunning venues",
  "Checklists and inspiration in one place",
  "Plan together, from first idea to the big day",
];

const AuthShell = ({
  eyebrow,
  title,
  description,
  children,
  footer,
  size = "md",
}: AuthShellProps) => {
  return (
    <main className="relative isolate flex flex-1 overflow-hidden bg-[#FFF9FC]">
      {/* Soft decorative background for the form side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -right-32 -top-32 h-[26rem] w-[26rem] rounded-full bg-[#FA4796]/10 blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 h-[22rem] w-[22rem] rounded-full bg-[#D81B7E]/[0.07] blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.9),transparent_60%)]" />
      </div>

      {/* Brand panel */}
      <aside className="relative hidden shrink-0 overflow-hidden bg-[#190C24] lg:flex lg:w-[46%] xl:w-[48%]">
        <Image
          src="/images/bg-1.avif"
          alt=""
          fill
          priority
          sizes="48vw"
          className="object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#0B0610]/85 via-[#190C24]/75 to-[#190C24]" />
        <div className="absolute -bottom-40 left-1/2 h-96 w-[36rem] -translate-x-1/2 rounded-full bg-[#D81B7E]/20 blur-3xl" />
        <div className="absolute inset-y-0 right-0 w-px bg-linear-to-b from-transparent via-white/15 to-transparent" />

        <div className="relative flex h-full w-full flex-col justify-between gap-10 p-10 xl:p-14">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/90 backdrop-blur">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#FA4796]"
            />
            Plan your wedding, your way
          </span>

          <div className="max-w-md">
            <h2 className="text-balance text-4xl font-semibold leading-[1.12] tracking-tight text-white xl:text-[3.25rem]">
              Every detail,
              <span className="block bg-linear-to-r from-[#FA4796] via-[#F06AAE] to-[#FFB3D9] bg-clip-text text-transparent">
                all in one place.
              </span>
            </h2>
            <p className="mt-4 max-w-sm text-pretty text-sm leading-relaxed text-white/70 xl:text-base">
              From the first spark of inspiration to the final dance, MyWedding
              helps you bring your day together beautifully.
            </p>

            <ul className="mt-9 space-y-4">
              {highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-3 text-sm leading-relaxed text-white/80"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#FA4796]/25 bg-[#D81B7E]/20 text-[#FA4796]"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3 w-3"
                    >
                      <path d="m4 10.5 4 4 8-9" />
                    </svg>
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>
          </div>

          <figure className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-5 w-5 text-[#FA4796]/70"
            >
              <path d="M9.6 5.4c-3 1.6-4.8 4-4.8 7.2 0 3.3 1.9 5.6 4.6 5.6 2.2 0 3.8-1.5 3.8-3.6 0-2-1.4-3.4-3.3-3.4-.4 0-.8 0-1.1.2.4-1.6 1.7-3 3.5-4L9.6 5.4Zm9 0c-3 1.6-4.8 4-4.8 7.2 0 3.3 1.9 5.6 4.6 5.6 2.2 0 3.8-1.5 3.8-3.6 0-2-1.4-3.4-3.3-3.4-.4 0-.8 0-1.1.2.4-1.6 1.7-3 3.5-4l-2.7-2Z" />
            </svg>
            <blockquote className="mt-3 text-pretty text-sm italic leading-relaxed text-white/75">
              Every detail matters. Every moment is special.
            </blockquote>
            <figcaption className="mt-3 text-xs uppercase tracking-[0.18em] text-white/40">
              The MyWedding promise
            </figcaption>
          </figure>
        </div>
      </aside>

      {/* Form panel */}
      <section className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14 lg:px-10 lg:py-16">
        <div className={`w-full ${size === "lg" ? "max-w-lg" : "max-w-md"}`}>
          <div className="relative overflow-hidden rounded-[1.75rem] border border-black/[0.06] bg-white p-6 shadow-[0_30px_80px_-45px_rgba(25,12,36,0.5)] sm:p-8 lg:p-9">
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-[#D81B7E] via-[#FA4796] to-[#FFB3D9]"
            />

            <span className="inline-flex items-center gap-2 rounded-full bg-[#D81B7E]/[0.08] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D81B7E]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#D81B7E]"
              />
              {eyebrow}
            </span>

            <h1 className="mt-4 text-balance text-[1.6rem] font-semibold leading-tight tracking-tight text-[#190C24] sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-pretty text-sm leading-relaxed text-[#190C24]/60">
              {description}
            </p>

            <div className="mt-7">{children}</div>
          </div>

          <div className="mt-6 text-center text-sm text-[#190C24]/60">
            {footer}
          </div>
        </div>
      </section>
    </main>
  );
};

export default AuthShell;
