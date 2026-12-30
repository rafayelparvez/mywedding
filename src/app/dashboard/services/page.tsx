"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { api, getApiErrorMessage } from "@/lib/api-client";
import DashboardShell, { DASH_NAV } from "@/components/DashboardShell";
import { EmptyState, LoadingState } from "@/components/AccountShell";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  formatDate,
  formatPrice,
  normalizeService,
  serviceLifecycleStatus,
} from "@/lib/format";
import type { Service } from "@/lib/services";
import type { UserRole } from "@/lib/roles";

type ServiceAction = "approve" | "reject" | "publish" | "unpublish" | "delete";

export default function ServicesPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const role = session?.user.role as UserRole | undefined;
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  const servicesQuery = useQuery({
    queryKey: ["admin", "services"],
    enabled: Boolean(session && role === "admin"),
    queryFn: async () => {
      const result = await api.admin.services.list({
        limit: 100,
        sortBy: "createdAt",
        sortOrder: "desc",
      });
      return {
        services: result.services.map(normalizeService),
        total: result.total,
      };
    },
  });

  const actionMutation = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: ServiceAction }) => {
      if (action === "approve") {
        await api.admin.services.approve(id);
        try {
          return await api.admin.services.setStatus(id, "active");
        } catch (err) {
          throw new Error(
            `Service approved, but it could not be published: ${getApiErrorMessage(err)}`
          );
        }
      }
      if (action === "reject") return api.admin.services.reject(id);
      if (action === "publish") return api.admin.services.setStatus(id, "active");
      if (action === "unpublish") return api.admin.services.setStatus(id, "inactive");
      return api.admin.services.remove(id);
    },
    onSuccess: async (_result, variables) => {
      setError(null);
      const messages: Record<ServiceAction, string> = {
        approve: "Service approved and published.",
        reject: "Service approval revoked.",
        publish: "Service published.",
        unpublish: "Service unpublished.",
        delete: "Service deleted.",
      };
      toast.success(messages[variables.action]);
      if (variables.action === "delete") setDeleteTarget(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "services"] }),
        queryClient.invalidateQueries({ queryKey: ["services"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
    onError: (err) => {
      const message = getApiErrorMessage(err, "Failed to update service");
      setError(message);
      toast.error(message);
      // Approval may have succeeded before publishing failed; refresh anyway.
      queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
    },
  });

  const services = useMemo(() => servicesQuery.data?.services ?? [], [servicesQuery.data]);
  const displayError =
    error ||
    (servicesQuery.error
      ? getApiErrorMessage(servicesQuery.error, "Failed to load services")
      : null);
  const busyId = actionMutation.isPending ? actionMutation.variables?.id : null;

  if (!isPending && session && role !== "admin") {
    return (
      <DashboardShell title="Manage services" description="Admin access required." nav={DASH_NAV}>
        <EmptyState
          title="Admin access required"
          description="Only administrators can review marketplace listings."
        />
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      title="Manage services"
      description="Approve vendor listings and control whether they are live in the marketplace."
      nav={DASH_NAV}
    >
      {displayError && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {displayError}
        </div>
      )}

      {isPending || (session && servicesQuery.isPending) ? (
        <LoadingState label="Loading services…" />
      ) : services.length === 0 ? (
        <EmptyState
          title="No services yet"
          description="Vendor listings will appear here for review."
        />
      ) : (
        <>
          <p className="mb-4 text-sm text-[#190C24]/55">
            Showing {services.length} of {servicesQuery.data?.total ?? services.length}{" "}
            {(servicesQuery.data?.total ?? services.length) === 1 ? "service" : "services"}
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const status = serviceLifecycleStatus(service);
              const isLive = status === "active";
              return (
                <article
                  key={service.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm"
                >
                  <div className="relative h-36 w-full bg-[#120A18]">
                    {service.image ? (
                      <Image
                        src={service.image}
                        alt={service.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-white/50">
                        {service.category}
                      </div>
                    )}
                    <span
                      className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${
                        isLive
                          ? "bg-[#10B981]/90 text-white"
                          : service.approved
                            ? "bg-black/60 text-white"
                            : "bg-[#FA4796]/90 text-white"
                      }`}
                    >
                      {isLive ? "Live" : service.approved ? "Approved" : "Pending"}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div>
                      <h3 className="text-base font-semibold text-[#190C24]">
                        {service.title}
                      </h3>
                      <p className="text-xs text-[#190C24]/55">
                        {service.vendorName || "Unknown vendor"} ·{" "}
                        {formatDate(service.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#D81B7E]">
                        {formatPrice(service.price)}
                      </span>
                      <span className="text-[11px] uppercase tracking-[0.1em] text-[#190C24]/45">
                        {service.category}
                      </span>
                    </div>

                    <div className="mt-auto flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        {isLive ? (
                          <Link
                            href={`/services/${service.id}`}
                            className="flex-1 rounded-xl border border-black/10 px-3 py-2 text-center text-xs font-medium text-[#190C24]/70 transition hover:border-[#D81B7E]/30 hover:text-[#D81B7E]"
                          >
                            Preview
                          </Link>
                        ) : (
                          <span className="flex-1 cursor-default rounded-xl border border-black/10 px-3 py-2 text-center text-xs font-medium text-[#190C24]/30">
                            Not live
                          </span>
                        )}

                        {!service.approved ? (
                          <button
                            type="button"
                            onClick={() =>
                              actionMutation.mutate({ id: service.id, action: "approve" })
                            }
                            disabled={busyId === service.id}
                            className="flex-1 rounded-xl bg-[#10B981]/12 px-3 py-2 text-xs font-semibold text-[#0F9D76] transition hover:bg-[#10B981]/20 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {busyId === service.id ? "Saving…" : "Approve"}
                          </button>
                        ) : isLive ? (
                          <button
                            type="button"
                            onClick={() =>
                              actionMutation.mutate({ id: service.id, action: "unpublish" })
                            }
                            disabled={busyId === service.id}
                            className="flex-1 rounded-xl bg-black/5 px-3 py-2 text-xs font-semibold text-[#190C24]/60 transition hover:bg-black/10 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {busyId === service.id ? "Saving…" : "Unpublish"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              actionMutation.mutate({ id: service.id, action: "publish" })
                            }
                            disabled={busyId === service.id}
                            className="flex-1 rounded-xl bg-[#10B981]/12 px-3 py-2 text-xs font-semibold text-[#0F9D76] transition hover:bg-[#10B981]/20 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {busyId === service.id ? "Saving…" : "Publish"}
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {service.approved && (
                          <button
                            type="button"
                            onClick={() =>
                              actionMutation.mutate({ id: service.id, action: "reject" })
                            }
                            disabled={busyId === service.id}
                            className="flex-1 rounded-xl border border-black/10 px-3 py-2 text-xs font-medium text-[#190C24]/60 transition hover:border-[#D81B7E]/30 hover:text-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Revoke approval
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(service)}
                          disabled={busyId === service.id}
                          className="flex-1 rounded-xl border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete this service?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” will be permanently removed from the marketplace.`
            : undefined
        }
        confirmLabel="Delete service"
        variant="danger"
        loading={actionMutation.isPending && actionMutation.variables?.action === "delete"}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            actionMutation.mutate({ id: deleteTarget.id, action: "delete" });
          }
        }}
      />
    </DashboardShell>
  );
}
