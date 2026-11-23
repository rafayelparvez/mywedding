"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useSession } from "@/lib/auth-client";
import { ROLE_LABELS, type UserRole } from "@/lib/roles";
import UserAvatar from "@/components/UserAvatar";
import SignOutButton from "@/components/SignOutButton";

export type AccountNavItem = { href: string; label: string };

const ADMIN_NAV: AccountNavItem[] = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/users", label: "Users" },
  { href: "/dashboard/services", label: "Services" },
  { href: "/dashboard/transactions", label: "Transactions" },
];

const VENDOR_NAV: AccountNavItem[] = [
  { href: "/vendor/dashboard", label: "Overview" },
  { href: "/vendor/my-services", label: "My Services" },
  { href: "/vendor/booking-requests", label: "Requests" },
  { href: "/vendor/add-service", label: "Add Service" },
  { href: "/vendor/subscription", label: "Subscription" },
];

const USER_NAV: AccountNavItem[] = [
  { href: "/dashboard", label: "Overview" },
  { href: "/my-bookings", label: "My Bookings" },
  { href: "/services", label: "Browse Services" },
  { href: "/profile/settings", label: "Settings" },
];

export function navForRole(role?: UserRole | null): AccountNavItem[] {
  if (role === "admin") return ADMIN_NAV;
  if (role === "vendor") return VENDOR_NAV;
  return USER_NAV;
}

export function dashboardHrefForRole(role?: UserRole | null): string {
  return role === "vendor" ? "/vendor/dashboard" : "/dashboard";
}

/**
 * Shared chrome for every signed-in page: page heading, role-aware tab
 * navigation and a profile chip with a working sign-out button.
 */
export default function AccountShell({
  title,
  description,
  nav,
  actions,
  children,
}: {
  title: string;
  description?: string;
  nav?: AccountNavItem[];
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const role = session?.user.role as UserRole | undefined;
  const items = nav ?? navForRole(role);

  return (
    <div className="min-h-screen bg-[#FDFBFC]">
      <div className="border-b border-black/5 bg-white/80">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D81B7E]">
                {ROLE_LABELS[role ?? "user"]} workspace
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#190C24] sm:text-3xl">
                {title}
              </h1>
              {description && (
                <p className="mt-1.5 max-w-2xl text-sm text-[#190C24]/60">
                  {description}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3">
              {actions}
              {session && (
                <div className="flex items-center gap-3 rounded-full border border-black/10 bg-white py-1.5 pl-2 pr-2 shadow-sm">
                  <UserAvatar
                    image={session.user.image}
                    name={session.user.name || session.user.email}
                    className="h-9 w-9"
                  />
                  <div className="hidden min-w-0 pr-1 sm:block">
                    <p className="max-w-[9rem] truncate text-sm font-semibold text-[#190C24]">
                      {session.user.name || session.user.email}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D81B7E]">
                      {ROLE_LABELS[role ?? "user"]}
                    </p>
                  </div>
                  <SignOutButton className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#D81B7E]/10 px-3 py-2 text-xs font-semibold text-[#D81B7E] transition hover:bg-[#D81B7E]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60" />
                </div>
              )}
            </div>
          </div>

          {items.length > 0 && (
            <nav
              aria-label="Account navigation"
              className="mt-7 flex gap-2 overflow-x-auto pb-1"
            >
              {items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] ${
                      isActive
                        ? "bg-linear-to-r from-[#D81B7E] to-[#FA4796] text-white shadow-sm shadow-[#D81B7E]/25"
                        : "border border-black/10 bg-white text-[#190C24]/70 hover:border-[#D81B7E]/30 hover:text-[#D81B7E]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </div>
    </div>
  );
}

/** Small reusable empty/placeholder state. */
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-black/10 bg-white px-6 py-14 text-center">
      <p className="text-base font-semibold text-[#190C24]">{title}</p>
      {description && (
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#190C24]/60">
          {description}
        </p>
      )}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

/** Small loading skeleton shared by account pages. */
export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-white px-6 py-8 text-sm text-[#190C24]/60">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#D81B7E]/30 border-t-[#D81B7E]" />
      {label}
    </div>
  );
}
