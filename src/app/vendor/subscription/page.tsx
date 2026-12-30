"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { api, getApiErrorMessage } from "@/lib/api-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import ConfirmDialog from "@/components/ConfirmDialog";
import { formatCurrencyAmount, formatDate } from "@/lib/format";
import type { UserRole } from "@/lib/roles";

function transactionStatusLabel(status?: string): string {
  if (status === "succeeded") return "Succeeded";
  if (status === "failed") return "Failed";
  if (status === "refunded") return "Refunded";
  return "Pending";
}

function transactionStatusStyles(status?: string): string {
  if (status === "succeeded") {
    return "bg-[#10B981]/10 text-[#0F9D76] border-[#10B981]/20";
  }
  if (status === "failed") {
    return "bg-[#F87171]/10 text-[#C0392B] border-[#F87171]/25";
  }
  if (status === "refunded") {
    return "bg-black/5 text-[#190C24]/60 border-black/15";
  }
  return "bg-[#FA4796]/10 text-[#C2146B] border-[#FA4796]/25";
}

function capitalize(value: string): string {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function VendorSubscriptionPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const role = session?.user.role as UserRole | undefined;
  const checkoutHandledRef = useRef(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelRequested, setCancelRequested] = useState(false);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  const enabled = Boolean(session && role === "vendor");

  const plansQuery = useQuery({
    queryKey: ["plans"],
    enabled,
    queryFn: async () => (await api.plans.list()).plans,
  });

  const subscriptionQuery = useQuery({
    queryKey: ["subscription"],
    enabled,
    queryFn: async () => (await api.subscription.get()).subscription,
  });

  const transactionsQuery = useQuery({
    queryKey: ["payments", "transactions"],
    enabled,
    queryFn: async () => {
      const result = await api.payments.transactions({ limit: 50 });
      return result.transactions;
    },
  });

  // React to the Stripe Checkout redirect (?checkout=success|cancelled).
  useEffect(() => {
    if (isPending || !session || checkoutHandledRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const result = params.get("checkout");
    if (!result) return;

    checkoutHandledRef.current = true;
    if (result === "success") {
      toast.success(
        "Checkout complete! Your plan activates as soon as Stripe confirms the payment."
      );
      queryClient.invalidateQueries({ queryKey: ["subscription"] });
      queryClient.invalidateQueries({ queryKey: ["payments", "transactions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    } else if (result === "cancelled") {
      toast("Checkout was cancelled. No charge was made.");
    }

    params.delete("checkout");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}`
    );
  }, [isPending, session, queryClient]);

  const checkoutMutation = useMutation({
    mutationFn: (planId: string) => api.payments.checkout(planId),
    onSuccess: (result) => {
      if (result.url) {
        toast.success("Redirecting to Stripe Checkout…");
        window.location.assign(result.url);
      } else {
        toast.error("Stripe Checkout did not return a redirect URL.");
      }
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Unable to start checkout"));
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => api.subscription.cancel(),
    onSuccess: async (result) => {
      setCancelDialogOpen(false);
      setCancelRequested(result.cancelAtPeriodEnd !== false);
      toast.success(
        "Subscription cancellation requested. Your plan stays active until the end of the billing period."
      );
      await queryClient.invalidateQueries({ queryKey: ["subscription"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Unable to cancel subscription"));
    },
  });

  const plans = useMemo(() => plansQuery.data ?? [], [plansQuery.data]);
  const subscription = subscriptionQuery.data;
  const transactions = useMemo(
    () => transactionsQuery.data ?? [],
    [transactionsQuery.data]
  );

  const loadError = plansQuery.error
    ? getApiErrorMessage(plansQuery.error, "Failed to load plans")
    : subscriptionQuery.error
      ? getApiErrorMessage(subscriptionQuery.error, "Failed to load subscription")
      : null;
  const billingError = transactionsQuery.error
    ? getApiErrorMessage(transactionsQuery.error, "Failed to load billing history")
    : null;
  const currentPlan = plans.find((plan) => plan.id === subscription?.plan);
  const isPremium = subscription?.premium === true;

  if (!isPending && session && role !== "vendor") {
    return (
      <AccountShell title="Subscription" description="Vendor access required.">
        <EmptyState
          title="Vendor access required"
          description="Sign in with a vendor account to manage your subscription."
        />
      </AccountShell>
    );
  }

  return (
    <AccountShell
      title="Subscription"
      description="Your current plan and the options available to grow your business."
    >
      {loadError && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {loadError}
        </div>
      )}

      {isPending ||
      (session && (plansQuery.isPending || subscriptionQuery.isPending)) ? (
        <LoadingState label="Loading your subscription…" />
      ) : (
        <>
          <section className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 bg-[#FFF9FC] px-6 py-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#190C24]/50">
                  Current plan
                </p>
                <p className="mt-1 text-2xl font-bold text-[#190C24]">
                  {isPremium ? capitalize(subscription?.plan || "") : "Free"}
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] ${
                    isPremium
                      ? "border-[#10B981]/20 bg-[#10B981]/10 text-[#0F9D76]"
                      : "border-black/10 bg-black/5 text-[#190C24]/60"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isPremium ? "bg-[#10B981]" : "bg-[#190C24]/30"
                    }`}
                  />
                  {subscription?.status || "free"}
                </span>
                {isPremium && currentPlan && (
                  <p className="mt-2 text-sm text-[#190C24]/60">{currentPlan.priceLabel}</p>
                )}
                {!isPremium && (
                  <p className="mt-2 text-sm text-[#190C24]/60">
                    Up to 3 active services
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-5 px-6 py-5 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                  {isPremium ? "Renews on" : "Subscription expires"}
                </p>
                <p className="mt-1 text-sm text-[#190C24]">
                  {isPremium
                    ? formatDate(subscription?.renewsAt ?? subscription?.expiresAt)
                    : subscription?.expiresAt
                      ? formatDate(subscription.expiresAt)
                      : "Free plan has no expiry"}
                </p>
                {cancelRequested && isPremium && (
                  <p className="mt-2 text-xs font-medium text-[#C2146B]">
                    Cancellation requested — stays active until the period ends.
                  </p>
                )}
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                  Included features
                </p>
                <ul className="mt-1 space-y-1 text-sm text-[#190C24]/70">
                  {(currentPlan?.features ?? ["Up to 3 active services"]).map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D81B7E]" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {isPremium && (
              <div className="border-t border-black/5 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setCancelDialogOpen(true)}
                  disabled={cancelMutation.isPending || cancelRequested}
                  className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold text-[#190C24]/70 transition hover:border-red-200 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cancelRequested
                    ? "Cancellation requested"
                    : cancelMutation.isPending
                      ? "Cancelling…"
                      : "Cancel subscription"}
                </button>
              </div>
            )}
          </section>

          <div className="mt-9 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#190C24]">Available plans</h2>
              <p className="mt-1 text-sm text-[#190C24]/55">
                The Free plan includes up to 3 active services. Premium plans remove the cap
                and are billed securely through Stripe Checkout.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => {
              const isCurrent = subscription?.plan === plan.id && isPremium;
              const disabled = isPremium || checkoutMutation.isPending;
              const pendingThisPlan =
                checkoutMutation.isPending && checkoutMutation.variables === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`flex flex-col rounded-2xl border bg-white p-6 shadow-sm ${
                    isCurrent
                      ? "border-[#D81B7E]/40 ring-1 ring-[#D81B7E]/20"
                      : "border-black/10"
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
                  <p className="mt-2 text-2xl font-bold text-[#190C24]">{plan.priceLabel}</p>

                  <ul className="mt-4 space-y-2 text-sm text-[#190C24]/70">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D81B7E]" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => checkoutMutation.mutate(plan.id)}
                    disabled={disabled}
                    className={`mt-6 inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] ${
                      disabled
                        ? "cursor-not-allowed bg-black/5 text-[#190C24]/40"
                        : "bg-linear-to-r from-[#D81B7E] to-[#FA4796] text-white shadow-sm shadow-[#D81B7E]/25 hover:brightness-110"
                    }`}
                  >
                    {pendingThisPlan
                      ? "Redirecting to Stripe…"
                      : isCurrent
                        ? "Active plan"
                        : isPremium
                          ? "Already subscribed"
                          : "Upgrade with Stripe"}
                  </button>
                </div>
              );
            })}
          </div>

          <section className="mt-10">
            <h2 className="text-lg font-semibold text-[#190C24]">Billing history</h2>
            {billingError && (
              <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
                {billingError}
              </div>
            )}
            {transactionsQuery.isPending ? (
              <div className="mt-4">
                <LoadingState label="Loading billing history…" />
              </div>
            ) : transactions.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  title="No payments yet"
                  description="Your subscription payments and their status will appear here."
                />
              </div>
            ) : (
              <div className="mt-4 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[36rem] text-left">
                    <thead className="bg-[#FDFBFC]">
                      <tr className="text-[11px] uppercase tracking-[0.1em] text-[#190C24]/50">
                        <th className="px-5 py-3 font-semibold">Plan</th>
                        <th className="px-5 py-3 font-semibold">Amount</th>
                        <th className="px-5 py-3 font-semibold">Status</th>
                        <th className="px-5 py-3 font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {transactions.map((transaction) => {
                        const id = String(transaction._id ?? transaction.id ?? "");
                        return (
                          <tr key={id} className="transition hover:bg-[#FDFBFC]">
                            <td className="px-5 py-3 text-sm font-medium text-[#190C24]">
                              {capitalize(String(transaction.plan ?? "")) || "—"}
                            </td>
                            <td className="px-5 py-3 text-sm text-[#190C24]/75">
                              {formatCurrencyAmount(
                                transaction.amount,
                                transaction.currency || "USD"
                              )}
                            </td>
                            <td className="px-5 py-3">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${transactionStatusStyles(
                                  transaction.status
                                )}`}
                              >
                                {transactionStatusLabel(transaction.status)}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-sm text-[#190C24]/60">
                              {formatDate(transaction.createdAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </>
      )}

      <ConfirmDialog
        open={cancelDialogOpen}
        title="Cancel your subscription?"
        description="Your plan stays active until the end of the current billing period, then returns to the Free plan with a 3-active-services limit."
        confirmLabel="Cancel subscription"
        cancelLabel="Keep plan"
        variant="danger"
        loading={cancelMutation.isPending}
        onCancel={() => setCancelDialogOpen(false)}
        onConfirm={() => cancelMutation.mutate()}
      />
    </AccountShell>
  );
}
