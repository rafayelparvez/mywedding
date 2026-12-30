"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { api, getApiErrorMessage } from "@/lib/api-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  formatPrice,
  normalizeService,
  serviceLifecycleStatus,
  serviceStatusStyles,
} from "@/lib/format";
import type { Service } from "@/lib/services";
import type { UserRole } from "@/lib/roles";

const statusText: Record<"active" | "pending" | "inactive", string> = {
  active: "Live",
  pending: "Pending approval",
  inactive: "Inactive",
};

type VendorServiceAction = "publish" | "unpublish" | "delete";

export default function VendorMyServicesPage() {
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
    queryKey: ["vendor", "services"],
    enabled: Boolean(session && role === "vendor"),
    queryFn: async () => {
      const result = await api.vendor.services.list();
      return result.services.map(normalizeService);
    },
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: VendorServiceAction }) => {
      if (action === "publish") return api.vendor.services.publish(id);
      if (action === "unpublish") return api.vendor.services.unpublish(id);
      return api.vendor.services.remove(id);
    },
    onSuccess: async (_result, variables) => {
      setError(null);
      const messages: Record<VendorServiceAction, string> = {
        publish: "Service published to the marketplace.",
        unpublish: "Service unpublished.",
        delete: "Service deleted.",
      };
      toast.success(messages[variables.action]);
      if (variables.action === "delete") setDeleteTarget(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["vendor", "services"] }),
        queryClient.invalidateQueries({ queryKey: ["services"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "services"] }),
      ]);
    },
    onError: (err) => {
      const message = getApiErrorMessage(err, "Failed to update service");
      setError(message);
      toast.error(message);
    },
  });

  const services = useMemo(() => servicesQuery.data ?? [], [servicesQuery.data]);
  const displayError =
    error ||
    (servicesQuery.error
      ? getApiErrorMessage(servicesQuery.error, "Failed to load your services")
      : null);
  const busyId = actionMutation.isPending ? actionMutation.variables?.id : null;

  if (!isPending && session && role !== "vendor") {
    return (
      <AccountShell title="My services" description="Vendor access required.">
        <EmptyState
          title="Vendor access required"
          description="Sign in with a vendor account to manage listings."
        />
      </AccountShell>
    );
  }

  return (
    <AccountShell
      title="My services"
      description="Manage the listings customers see in the marketplace."
      actions={
        <Link
          href="/vendor/add-service"
          className="hidden items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] to-[#FA4796] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110 sm:inline-flex"
        >
          Add service
        </Link>
      }
    >
      {displayError && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {displayError}
        </div>
      )}

      {isPending || (session && servicesQuery.isPending) ? (
        <LoadingState label="Loading your services…" />
      ) : services.length === 0 ? (
        <EmptyState
          title="No services yet"
          description="Publish your first listing to start receiving booking requests."
          action={
            <Link
              href="/vendor/add-service"
              className="inline-flex items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] to-[#FA4796] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition hover:brightness-110"
            >
              Add your first service
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const status = serviceLifecycleStatus(service);
            const isPublished = status === "active";
            return (
              <article
                key={service.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative h-40 w-full bg-[#120A18]">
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
                    className={`absolute right-3 top-3 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${serviceStatusStyles(
                      status
                    )}`}
                  >
                    {statusText[status]}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div>
                    <h3 className="text-base font-semibold text-[#190C24]">
                      {service.title}
                    </h3>
                    <p className="text-xs uppercase tracking-[0.1em] text-[#190C24]/45">
                      {service.category}
                    </p>
                  </div>
                  <p className="text-lg font-semibold text-[#D81B7E]">
                    {formatPrice(service.price)}
                  </p>
                  <div className="mt-auto flex flex-col gap-2">
                    {isPublished ? (
                      <Link
                        href={`/services/${service.id}`}
                        className="rounded-xl border border-black/10 px-3 py-2 text-center text-xs font-medium text-[#190C24]/70 transition hover:border-[#D81B7E]/30 hover:text-[#D81B7E]"
                      >
                        Preview
                      </Link>
                    ) : (
                      <span className="rounded-xl border border-black/10 px-3 py-2 text-center text-xs font-medium text-[#190C24]/35">
                        {status === "pending"
                          ? "Visible after admin approval"
                          : "Publish to make live"}
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/vendor/add-service?edit=${encodeURIComponent(service.id)}`}
                        className="flex-1 rounded-xl border border-black/10 px-3 py-2 text-center text-xs font-medium text-[#190C24]/70 transition hover:border-[#D81B7E]/30 hover:text-[#D81B7E]"
                      >
                        Edit
                      </Link>
                      {isPublished ? (
                        <button
                          type="button"
                          onClick={() =>
                            actionMutation.mutate({ id: service.id, action: "unpublish" })
                          }
                          disabled={busyId === service.id}
                          className="flex-1 rounded-xl border border-black/10 px-3 py-2 text-xs font-medium text-[#190C24]/70 transition hover:border-[#D81B7E]/30 hover:text-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {busyId === service.id ? "Saving…" : "Unpublish"}
                        </button>
                      ) : service.approved ? (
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
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(service)}
                      disabled={busyId === service.id}
                      className="rounded-xl border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {busyId === service.id && actionMutation.variables?.action === "delete"
                        ? "Deleting…"
                        : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete this service?"
        description={
          deleteTarget
            ? `“${deleteTarget.title}” will be removed from the marketplace. This cannot be undone.`
            : undefined
        }
        variant="danger"
        confirmLabel="Delete service"
        loading={
          actionMutation.isPending && actionMutation.variables?.action === "delete"
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            actionMutation.mutate({ id: deleteTarget.id, action: "delete" });
          }
        }}
      />
    </AccountShell>
  );
}
