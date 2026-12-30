"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { api, getApiErrorMessage } from "@/lib/api-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import ConfirmDialog from "@/components/ConfirmDialog";
import UserAvatar from "@/components/UserAvatar";
import {
  formatDate,
  normalizeBooking,
  normalizeService,
  serviceMapFrom,
  type BookingView,
} from "@/lib/format";
import type { UserRole } from "@/lib/roles";

export default function VendorBookingRequestsPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const role = session?.user.role as UserRole | undefined;
  const [error, setError] = useState<string | null>(null);
  const [actionTarget, setActionTarget] = useState<{
    booking: BookingView;
    action: "accept" | "reject";
  } | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  const requestsQuery = useQuery({
    queryKey: ["vendor", "bookings", "pending"],
    enabled: Boolean(session && role === "vendor"),
    queryFn: async (): Promise<BookingView[]> => {
      const [bookingsResult, servicesResult] = await Promise.all([
        api.vendor.bookings.list("pending"),
        api.vendor.services.list(),
      ]);
      const serviceMap = serviceMapFrom(servicesResult.services.map(normalizeService));
      return bookingsResult.bookings
        .map((booking) =>
          normalizeBooking(booking, serviceMap.get(String(booking.serviceId ?? "")) ?? null)
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "accept" | "reject" }) =>
      action === "accept"
        ? api.vendor.bookings.accept(id)
        : api.vendor.bookings.reject(id),
    onSuccess: async (_result, variables) => {
      setError(null);
      setActionTarget(null);
      toast.success(
        variables.action === "accept" ? "Booking request accepted." : "Booking request declined."
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["vendor", "bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["bookings"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
    onError: (err) => {
      const message = getApiErrorMessage(err, "Failed to update booking request");
      setError(message);
      toast.error(message);
    },
  });

  const requests = useMemo(() => requestsQuery.data ?? [], [requestsQuery.data]);
  const displayError =
    error ||
    (requestsQuery.error
      ? getApiErrorMessage(requestsQuery.error, "Failed to fetch booking requests")
      : null);
  const busyId = actionMutation.isPending ? actionMutation.variables?.id : null;

  if (!isPending && session && role !== "vendor") {
    return (
      <AccountShell title="Booking requests" description="Vendor access required.">
        <EmptyState
          title="Vendor access required"
          description="Sign in with a vendor account to manage booking requests."
        />
      </AccountShell>
    );
  }

  return (
    <AccountShell
      title="Booking requests"
      description="Review customer requests and confirm the ones you can take on."
    >
      {displayError && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {displayError}
        </div>
      )}

      {isPending || (session && requestsQuery.isPending) ? (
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
                    {request.eventDate ? formatDate(request.eventDate) : "Not specified"}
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
                  onClick={() => setActionTarget({ booking: request, action: "accept" })}
                  disabled={busyId === request.id}
                  className="flex-1 rounded-xl bg-[#10B981]/12 px-4 py-2.5 text-sm font-semibold text-[#0F9D76] transition hover:bg-[#10B981]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busyId === request.id ? "Working…" : "Accept request"}
                </button>
                <button
                  type="button"
                  onClick={() => setActionTarget({ booking: request, action: "reject" })}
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

      <ConfirmDialog
        open={actionTarget !== null}
        title={
          actionTarget?.action === "accept"
            ? "Accept this booking request?"
            : "Decline this booking request?"
        }
        description={
          actionTarget
            ? actionTarget.action === "accept"
              ? "The customer will see this request as accepted and you can coordinate the details directly."
              : "The customer will see this request as rejected. They can send a new request later."
            : undefined
        }
        confirmLabel={actionTarget?.action === "accept" ? "Accept request" : "Decline request"}
        variant={actionTarget?.action === "reject" ? "danger" : "default"}
        loading={actionMutation.isPending}
        onCancel={() => setActionTarget(null)}
        onConfirm={() => {
          if (actionTarget) {
            actionMutation.mutate({
              id: actionTarget.booking.id,
              action: actionTarget.action,
            });
          }
        }}
      />
    </AccountShell>
  );
}
