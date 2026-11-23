"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import AccountShell, { LoadingState } from "@/components/AccountShell";
import { formatDate } from "@/lib/format";

interface Subscription {
  plan: string;
  status: string;
  price: string;
  features: string[];
  currentPeriodEnd: string;
}

const PLANS = [
  {
    name: "Basic",
    price: "$29 / month",
    features: ["Up to 5 services", "Pending booking requests", "Basic analytics"],
  },
  {
    name: "Pro",
    price: "$79 / month",
    features: ["Up to 20 services", "Accepted booking requests", "Advanced analytics"],
  },
  {
    name: "Enterprise",
    price: "Custom",
    features: ["Unlimited services", "Priority support", "Custom integrations"],
  },
];

export default function VendorSubscriptionPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/vendor/subscription", { cache: "no-store" });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Failed to load subscription");
        if (!cancelled) setSubscription(result.subscription as Subscription);
      } catch (err) {
        if (!cancelled) setError((err as Error).message || "Failed to load subscription");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [isPending, session]);

  return (
    <AccountShell
      title="Subscription"
      description="Your current plan and the options available to grow your business."
    >
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading your subscription…" />
      ) : (
        <>
          {subscription && (
            <section className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 bg-[#FFF9FC] px-6 py-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#190C24]/50">
                    Current plan
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#190C24]">
                    {subscription.plan}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/20 bg-[#10B981]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#0F9D76]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                    {subscription.status}
                  </span>
                  <p className="mt-2 text-sm text-[#190C24]/60">{subscription.price}</p>
                </div>
              </div>

              <div className="grid gap-5 px-6 py-5 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                    Renews on
                  </p>
                  <p className="mt-1 text-sm text-[#190C24]">
                    {formatDate(subscription.currentPeriodEnd)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                    Included features
                  </p>
                  <ul className="mt-1 space-y-1 text-sm text-[#190C24]/70">
                    {subscription.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D81B7E]" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          <h2 className="mt-9 text-lg font-semibold text-[#190C24]">Available plans</h2>

          <div className="mt-4 grid gap-5 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const isCurrent = subscription?.plan === plan.name;
              return (
                <div
                  key={plan.name}
                  className={`flex flex-col rounded-2xl border bg-white p-6 shadow-sm ${
                    isCurrent ? "border-[#D81B7E]/40 ring-1 ring-[#D81B7E]/20" : "border-black/10"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#190C24]">{plan.name}</h3>
                    {isCurrent && (
                      <span className="rounded-full bg-[#D81B7E]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#D81B7E]">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-2xl font-bold text-[#190C24]">{plan.price}</p>

                  <ul className="mt-4 space-y-2 text-sm text-[#190C24]/70">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D81B7E]" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <a
                    href={`mailto:hello@mywedding.app?subject=${encodeURIComponent(
                      `Upgrade to the ${plan.name} plan`
                    )}`}
                    className={`mt-6 inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] ${
                      isCurrent
                        ? "pointer-events-none bg-black/5 text-[#190C24]/40"
                        : "bg-linear-to-r from-[#D81B7E] to-[#FA4796] text-white shadow-sm shadow-[#D81B7E]/25 hover:brightness-110"
                    }`}
                  >
                    {isCurrent ? "Active plan" : "Contact us"}
                  </a>
                </div>
              );
            })}
          </div>
        </>
      )}
    </AccountShell>
  );
}
