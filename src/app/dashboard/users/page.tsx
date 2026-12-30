"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { api, getApiErrorMessage, type RawUser } from "@/lib/api-client";
import DashboardShell, { DASH_NAV } from "@/components/DashboardShell";
import { EmptyState, LoadingState } from "@/components/AccountShell";
import UserAvatar from "@/components/UserAvatar";
import { formatDate } from "@/lib/format";
import type { UserRole } from "@/lib/roles";

interface AdminUser {
  id: string;
  name: string | null;
  email: string | null;
  role: UserRole;
  image?: string | null;
  createdAt?: string | Date;
  isBlocked?: boolean;
}

const roleStyles: Record<UserRole, string> = {
  admin: "bg-[#D81B7E]/10 text-[#C2146B]",
  vendor: "bg-[#FA4796]/10 text-[#C2146B]",
  user: "bg-[#10B981]/10 text-[#0F9D76]",
};

const ROLE_OPTIONS: UserRole[] = ["user", "vendor", "admin"];

function toAdminUser(raw: RawUser): AdminUser {
  const role = raw.role === "admin" || raw.role === "vendor" ? raw.role : "user";
  return {
    id: String(raw.id ?? raw._id ?? ""),
    name: raw.name ?? null,
    email: raw.email ?? null,
    role,
    image: raw.image ?? null,
    createdAt: raw.createdAt,
    isBlocked: raw.isBlocked === true,
  };
}

export default function UsersPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const queryClient = useQueryClient();
  const role = session?.user.role as UserRole | undefined;
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  const usersQuery = useQuery({
    queryKey: ["admin", "users"],
    enabled: Boolean(session && role === "admin"),
    queryFn: async () => {
      const result = await api.admin.users.list({ limit: 100, sortBy: "createdAt", sortOrder: "desc" });
      return {
        users: result.users.map(toAdminUser),
        total: result.total,
      };
    },
  });

  const blockMutation = useMutation({
    mutationFn: ({ id, blocked }: { id: string; blocked: boolean }) =>
      blocked ? api.admin.users.unblock(id) : api.admin.users.block(id),
    onSuccess: async (_data, variables) => {
      setError(null);
      toast.success(
        variables.blocked
          ? "User unblocked successfully. They can now access the platform."
          : "User blocked successfully. They can no longer access the platform."
      );
      await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
    },
    onError: (err) => {
      const message = getApiErrorMessage(err, "Failed to update user status");
      setError(message);
      toast.error(message);
    },
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role: newRole }: { id: string; role: UserRole }) =>
      api.admin.users.updateRole(id, newRole),
    onSuccess: async () => {
      setError(null);
      toast.success("User role updated successfully.");
      await queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
    },
    onError: (err) => {
      const message = getApiErrorMessage(err, "Failed to update user role");
      setError(message);
      toast.error(message);
    },
  });

  const users = useMemo(() => usersQuery.data?.users ?? [], [usersQuery.data]);
  const total = usersQuery.data?.total ?? users.length;
  const loading = Boolean(session) && usersQuery.isPending;
  const displayError =
    error ||
    (usersQuery.error ? getApiErrorMessage(usersQuery.error, "Failed to load users") : null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return users;
    return users.filter((user) =>
      `${user.name ?? ""} ${user.email ?? ""} ${user.role}`
        .toLowerCase()
        .includes(term)
    );
  }, [users, query]);

  if (!isPending && session && role !== "admin") {
    return (
      <DashboardShell title="Manage users" description="Admin access required." nav={DASH_NAV}>
        <EmptyState
          title="Admin access required"
          description="Only administrators can manage users."
        />
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      title="Manage users"
      description="Every account registered on MyWedding, newest first."
      nav={DASH_NAV}
    >
      {displayError && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {displayError}
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#190C24]/55">
          {filtered.length} of {total} {total === 1 ? "account" : "accounts"}
        </p>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email or role…"
          className="w-full max-w-xs rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm text-[#190C24] placeholder-[#190C24]/40 transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
        />
      </div>

      {loading ? (
        <LoadingState label="Loading users…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={users.length === 0 ? "No users found" : "No matching users"}
          description={
            users.length === 0
              ? "Accounts will appear here as people register."
              : "Try a different search term."
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem] text-left">
              <thead className="bg-[#FDFBFC]">
                <tr className="text-[11px] uppercase tracking-[0.1em] text-[#190C24]/50">
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {filtered.map((user) => {
                  const isSelf = user.id === session?.user.id;
                  const isBlocking =
                    blockMutation.isPending && blockMutation.variables?.id === user.id;
                  const isChangingRole =
                    roleMutation.isPending && roleMutation.variables?.id === user.id;
                  return (
                    <tr key={user.id} className="transition hover:bg-[#FDFBFC]">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            image={user.image}
                            name={user.name || user.email}
                            className="h-9 w-9"
                          />
                          <span className="text-sm font-medium text-[#190C24]">
                            {user.name || "Unnamed user"}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <a
                          href={`mailto:${user.email ?? ""}`}
                          className="text-sm text-[#190C24]/70 transition hover:text-[#D81B7E]"
                        >
                          {user.email || "—"}
                        </a>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${roleStyles[user.role]}`}
                          >
                            {user.role}
                          </span>
                          {!isSelf && (
                            <select
                              aria-label={`Change role for ${user.email ?? user.name ?? "user"}`}
                              value={user.role}
                              disabled={isChangingRole}
                              onChange={(event) =>
                                roleMutation.mutate({
                                  id: user.id,
                                  role: event.target.value as UserRole,
                                })
                              }
                              className="rounded-lg border border-black/10 bg-white px-2 py-1 text-xs font-medium text-[#190C24]/70 focus:border-[#D81B7E] focus:outline-none disabled:opacity-50"
                            >
                              {ROLE_OPTIONS.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        {user.isBlocked ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-red-700">
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              className="h-3 w-3"
                            >
                              <circle cx="12" cy="12" r="10" />
                              <path d="m4.93 4.93 14.14 14.14" />
                            </svg>
                            Blocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0F9D76]">
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              className="h-3 w-3"
                            >
                              <path d="M20 6 9 17l-5-5" />
                            </svg>
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-sm text-[#190C24]/60">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-3">
                        {user.role !== "admin" && !isSelf && (
                          <button
                            type="button"
                            onClick={() =>
                              blockMutation.mutate({
                                id: user.id,
                                blocked: user.isBlocked === true,
                              })
                            }
                            disabled={isBlocking}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                              user.isBlocked
                                ? "border border-[#10B981]/30 bg-[#10B981]/10 text-[#0F9D76] hover:bg-[#10B981]/20"
                                : "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                            } disabled:cursor-not-allowed disabled:opacity-50`}
                          >
                            {isBlocking
                              ? "Processing..."
                              : user.isBlocked
                                ? "Unblock"
                                : "Block"}
                          </button>
                        )}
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
