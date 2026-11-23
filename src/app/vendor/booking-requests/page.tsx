"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import { formatDate } from "@/lib/format";
import UserAvatar from "@/components/UserAvatar";

interface BookingRequest {
  id: string;
  serviceTitle: string;
  vendorName?: string;
  eventDate?: string;
  eventLocation?: string;
  message?: string;
  userName?: string;
  userImage?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

export default function VendorBookingRequestsPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [requests, setRequests] = useState<BookingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    let cancelled = false;

    async function fetchRequests() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/vendor/booking-requests", { cache: "no-store" });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Failed to fetch booking requests");
        if (!cancelled) setRequests((result.bookings ?? []) as BookingRequest[]);
      } catch (err) {
        if (!cancelled) {
          setError((err as Error).message || "Failed to fetch booking requests");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchRequests();

    return () => {
      cancelled = true;
    };
  }, [isPending, session]);

  async function handleAction(bookingId: string, action: "accept" | "reject") {
    if (busyId) return;
    const question =
      action === "accept" ? "Accept this booking request?" : "Reject this booking request?";
    if (!window.confirm(question)) return;

    setBusyId(bookingId);
    setError(null);

    try {
      const res = await fetch(
        `/api/vendor/booking-requests?action=${action}&bookingId=${encodeURIComponent(
          bookingId
        )}`,
        { method: "POST" }
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || `Failed to ${action} booking`);
      setRequests((prev) => prev.filter((request) => request.id !== bookingId));
    } catch (err) {
      setError((err as Error).message || `Failed to ${action} booking`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AccountShell
      title="Booking requests"
      description="Review customer requests and confirm the ones you can take on."
    >
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading booking requests…" />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No pending requests"
          description="New requests from customers will show up here."
          action={
            <Link
              href="/vendor/my-services"
              className="inline-flex items-center justify-center rounded-full border border-black/10 px-5 py-2.5 text-sm font-medium text-[#190C24]/70 transition hover:border-[#D81B7E]/30 hover:text-[#D81B7E]"
            >
              Manage my services
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          <p className="text-sm text-[#190C24]/55">
            {requests.length} pending {requests.length === 1 ? "request" : "requests"}
          </p>

          {requests.map((request) => (
            <article
              key={request.id}
              className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-black/5 px-5 py-4">
                <div className="flex items-center gap-3">
                  <UserAvatar
                    image={request.userImage}
                    name={request.userName || "Customer"}
                    className="h-10 w-10"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#190C24]">
                      {request.userName || "Customer"}
                    </p>
                    <p className="text-xs text-[#190C24]/55">
                      Requested {formatDate(request.createdAt)}
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#FA4796]/25 bg-[#FA4796]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C2146B]">
                  Pending
                </span>
              </div>

              <div className="grid gap-5 px-5 py-4 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                    Service
                  </p>
                  <p className="mt-0.5 text-sm text-[#190C24]">
                    {request.serviceTitle || "Service"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                    Event date
                  </p>
                  <p className="mt-0.5 text-sm text-[#190C24]">
                    {request.eventDate || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                    Location
                  </p>
                  <p className="mt-0.5 text-sm text-[#190C24]">
                    {request.eventLocation || "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#190C24]/45">
                    Message
                  </p>
                  <p className="mt-0.5 text-sm text-[#190C24]/70">
                    {request.message || "No message provided"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-black/5 px-5 py-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => handleAction(request.id, "accept")}
                  disabled={busyId === request.id}
                  className="flex-1 rounded-xl bg-[#10B981]/12 px-4 py-2.5 text-sm font-semibold text-[#0F9D76] transition hover:bg-[#10B981]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busyId === request.id ? "Working…" : "Accept request"}
                </button>
                <button
                  type="button"
                  onClick={() => handleAction(request.id, "reject")}
                  disabled={busyId === request.id}
                  className="flex-1 rounded-xl border border-[#D81B7E]/30 px-4 py-2.5 text-sm font-medium text-[#D81B7E] transition hover:bg-[#D81B7E]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Decline
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </AccountShell>
  );
}
