"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useSession } from "@/lib/auth-client";
import AccountShell, { EmptyState, LoadingState } from "@/components/AccountShell";
import UserAvatar from "@/components/UserAvatar";
import { formatDate } from "@/lib/format";
import type { UserRole } from "@/lib/roles";

interface AdminUser {
  id: string;
  name: string | null;
  email: string | null;
  role: UserRole;
  image?: string | null;
  createdAt: string;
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
        const res = await fetch("/api/admin/users", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch users");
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
                  <th className="px-5 py-3 font-semibold">Joined</th>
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
                    <td className="px-5 py-3 text-sm text-[#190C24]/60">
                      {formatDate(user.createdAt)}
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
