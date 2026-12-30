"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSession } from "@/lib/auth-client";
import { api, getApiErrorMessage } from "@/lib/api-client";
import DashboardShell, { DASH_NAV } from "@/components/DashboardShell";
import { EmptyState, LoadingState } from "@/components/AccountShell";
import { formatCurrencyAmount, formatDate } from "@/lib/format";
import type { UserRole } from "@/lib/roles";

const FILTERS = ["all", "pending", "succeeded", "failed", "refunded"] as const;
type Filter = (typeof FILTERS)[number];

function transactionStatusStyles(status: string): string {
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

function transactionStatusLabel(status: string): string {
  if (status === "succeeded") return "Succeeded";
  if (status === "failed") return "Failed";
  if (status === "refunded") return "Refunded";
  return "Pending";
}

function planLabel(plan?: string): string {
  if (!plan) return "—";
  return plan.charAt(0).toUpperCase() + plan.slice(1);
}

export default function TransactionsPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const role = session?.user.role as UserRole | undefined;
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  const transactionsQuery = useQuery({
    queryKey: ["admin", "transactions", filter],
    enabled: Boolean(session && role === "admin"),
    placeholderData: keepPreviousData,
    queryFn: () =>
      api.admin.transactions.list({
        status: filter === "all" ? undefined : filter,
        limit: 100,
        sortBy: "createdAt",
        sortOrder: "desc",
      }),
  });

  if (!isPending && session && role !== "admin") {
    return (
      <DashboardShell title="Transactions" description="Admin access required." nav={DASH_NAV}>
        <EmptyState
          title="Admin access required"
          description="Only administrators can view platform transactions."
        />
      </DashboardShell>
    );
  }

  const transactions = transactionsQuery.data?.transactions ?? [];
  const total = transactionsQuery.data?.total ?? 0;
  const error = transactionsQuery.error
    ? getApiErrorMessage(transactionsQuery.error, "Failed to load transactions")
    : null;

  return (
    <DashboardShell
      title="Transactions"
      description="Vendor subscription Checkout payments and their Stripe status."
      nav={DASH_NAV}
    >
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setFilter(option)}
            className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] transition ${
              filter === option
                ? "bg-[#D81B7E] text-white shadow-sm shadow-[#D81B7E]/25"
                : "border border-black/10 bg-white text-[#190C24]/60 hover:border-[#D81B7E]/30 hover:text-[#D81B7E]"
            }`}
          >
            {option}
          </button>
        ))}
        <span className="ml-auto text-sm text-[#190C24]/55">
          Showing {transactions.length} of {total}
        </span>
      </div>

      {isPending || (session && transactionsQuery.isPending) ? (
        <LoadingState label="Loading transactions…" />
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No transactions found"
          description={
            filter === "all"
              ? "Vendor subscription payments will appear here after checkout."
              : "No transactions match this filter."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left">
              <thead className="bg-[#FDFBFC]">
                <tr className="text-[11px] uppercase tracking-[0.1em] text-[#190C24]/50">
                  <th className="px-5 py-3 font-semibold">Vendor</th>
                  <th className="px-5 py-3 font-semibold">Plan</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Transaction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {transactions.map((transaction) => {
                  const id = String(transaction._id ?? transaction.id ?? "");
                  const status = String(transaction.status ?? "pending");
                  return (
                    <tr key={id} className="transition hover:bg-[#FDFBFC]">
                      <td className="px-5 py-3">
                        <p className="text-sm font-medium text-[#190C24]">
                          {transaction.vendor?.name || "Unknown vendor"}
                        </p>
                        <p className="text-xs text-[#190C24]/50">
                          {transaction.vendor?.email || transaction.vendorId || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-sm text-[#190C24]/75">
                        {planLabel(transaction.plan)}
                      </td>
                      <td className="px-5 py-3 text-sm font-semibold text-[#190C24]">
                        {formatCurrencyAmount(transaction.amount, transaction.currency || "USD")}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${transactionStatusStyles(
                            status
                          )}`}
                        >
                          {transactionStatusLabel(status)}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-sm text-[#190C24]/60">
                        {formatDate(transaction.createdAt)}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-[#190C24]/45">
                        {transaction.stripeSessionId
                          ? String(transaction.stripeSessionId).slice(-14)
                          : id.slice(-10) || "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
