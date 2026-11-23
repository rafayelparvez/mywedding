"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useSession } from "@/lib/auth-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import { formatDate, statusLabel, statusStyles } from "@/lib/format";

interface Transaction {
  id: string;
  userId: string;
  serviceTitle: string;
  vendorName?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
  respondedAt?: string;
  userEmail?: string;
}

const FILTERS = ["all", "pending", "accepted", "rejected"] as const;
type Filter = (typeof FILTERS)[number];

export default function TransactionsPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    let cancelled = false;

    async function loadTransactions() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/admin/transactions", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch transactions");
        if (!cancelled) setTransactions((data.transactions ?? []) as Transaction[]);
      } catch (err) {
        if (!cancelled) {
          setError((err as Error).message || "Failed to load transactions");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadTransactions();

    return () => {
      cancelled = true;
    };
  }, [isPending, session]);

  const visible = useMemo(
    () =>
      filter === "all"
        ? transactions
        : transactions.filter((transaction) => transaction.status === filter),
    [transactions, filter]
  );

  return (
    <AccountShell
      title="Transactions"
      description="Every booking request made across the platform."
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
          {visible.length} of {transactions.length}
        </span>
      </div>

      {isLoading ? (
        <LoadingState label="Loading transactions…" />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No transactions found"
          description={
            transactions.length === 0
              ? "Booking activity will appear here as customers request services."
              : "No transactions match this filter."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-left">
              <thead className="bg-[#FDFBFC]">
                <tr className="text-[11px] uppercase tracking-[0.1em] text-[#190C24]/50">
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Service</th>
                  <th className="px-5 py-3 font-semibold">Vendor</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Requested</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {visible.map((transaction) => (
                  <tr key={transaction.id} className="transition hover:bg-[#FDFBFC]">
                    <td className="px-5 py-3 text-sm text-[#190C24]/75">
                      {transaction.userEmail || "Unknown"}
                    </td>
                    <td className="px-5 py-3 text-sm font-medium text-[#190C24]">
                      {transaction.serviceTitle || "Service"}
                    </td>
                    <td className="px-5 py-3 text-sm text-[#190C24]/60">
                      {transaction.vendorName || "—"}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${statusStyles(
                          transaction.status
                        )}`}
                      >
                        {statusLabel(transaction.status)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-sm text-[#190C24]/60">
                      {formatDate(transaction.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AccountShell>
  );
}
