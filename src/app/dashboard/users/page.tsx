"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useSession } from "@/lib/auth-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import UserAvatar from "@/components/UserAvatar";
import { formatDate } from "@/lib/format";
import type { UserRole } from "@/lib/roles";
import toast from "react-hot-toast";

interface AdminUser {
  id: string;
  name: string | null;
  email: string | null;
  role: UserRole;
  image?: string | null;
  createdAt: string;
  isBlocked?: boolean;
}

const roleStyles: Record<UserRole, string> = {
  admin: "bg-[#D81B7E]/10 text-[#C2146B]",
  vendor: "bg-[#FA4796]/10 text-[#C2146B]",
  user: "bg-[#10B981]/10 text-[#0F9D76]",
};

export default function UsersPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [blockingUserId, setBlockingUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    let cancelled = false;

    async function loadUsers() {
      setIsLoading(true);
      setError(null);
      try {
        const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const sessionToken = session?.session?.token;

        const res = await fetch(`${API_BASE_URL}/api/admin/users`, {
          headers: sessionToken ? {
            'Authorization': `Bearer ${sessionToken}`
          } : {},
          credentials: 'include',
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error?.message || "Failed to fetch users");
        if (!cancelled) setUsers((data.users ?? []) as AdminUser[]);
      } catch (err) {
        if (!cancelled) setError((err as Error).message || "Failed to load users");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, [isPending, session]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return users;
    return users.filter((user) =>
      `${user.name ?? ""} ${user.email ?? ""} ${user.role}`
        .toLowerCase()
        .includes(term)
    );
  }, [users, query]);

  async function toggleBlockUser(userId: string, currentlyBlocked: boolean) {
    if (!session?.session?.token) return;

    setBlockingUserId(userId);
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const action = currentlyBlocked ? 'unblock' : 'block';

      const res = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/${action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.session.token}`
        },
        credentials: 'include',
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error?.message || `Failed to ${action} user`);
      }

      // Update local state
      setUsers(prevUsers =>
        prevUsers.map(user =>
          user.id === userId ? { ...user, isBlocked: !currentlyBlocked } : user
        )
      );

      // Show success toast (you can implement toast later)
      const actionText = currentlyBlocked ? 'unblocked' : 'blocked';
      toast.success(
        currentlyBlocked
          ? 'User unblocked successfully. They can now access the platform.'
          : 'User blocked successfully. They can no longer access the platform.'
      );
    } catch (err) {
      const message = (err as Error).message;
      setError(message);
      toast.error(message || 'Failed to update user status');
    } finally {
      setBlockingUserId(null);
    }
  }

  return (
    <AccountShell
      title="Manage users"
      description="Every account registered on MyWedding, newest first."
    >
      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#190C24]/55">
          {users.length} total {users.length === 1 ? "account" : "accounts"}
        </p>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email or role…"
          className="w-full max-w-xs rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm text-[#190C24] placeholder-[#190C24]/40 transition focus:border-[#D81B7E] focus:outline-none focus:ring-2 focus:ring-[#D81B7E]/30"
        />
      </div>

      {isLoading ? (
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
            <table className="w-full min-w-[42rem] text-left">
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
                {filtered.map((user) => (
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
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${roleStyles[user.role]}`}
                      >
                        {user.role}
                      </span>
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
                      {user.role !== 'admin' && (
                        <button
                          onClick={() => toggleBlockUser(user.id, user.isBlocked ?? false)}
                          disabled={blockingUserId === user.id}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                            user.isBlocked
                              ? 'border border-[#10B981]/30 bg-[#10B981]/10 text-[#0F9D76] hover:bg-[#10B981]/20'
                              : 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                          } disabled:cursor-not-allowed disabled:opacity-50`}
                        >
                          {blockingUserId === user.id ? (
                            <>
                              <svg
                                aria-hidden="true"
                                className="h-3 w-3 animate-spin"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={3}
                              >
                                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                              </svg>
                              Processing...
                            </>
                          ) : user.isBlocked ? (
                            <>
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
                              Unblock
                            </>
                          ) : (
                            <>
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
                              Block
                            </>
                          )}
                        </button>
                      )}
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
