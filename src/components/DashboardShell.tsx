"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useSession } from "@/lib/auth-client";
import { ROLE_LABELS, type UserRole } from "@/lib/roles";
import UserAvatar from "@/components/UserAvatar";
import SignOutButton from "@/components/SignOutButton";

export type DashNavItem = {
  href: string;
  label: string;
  icon?: ReactNode;
};

const navIconClass = "h-5 w-5";

function NavSvg({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      className={navIconClass}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const icons = {
  overview: (
    <NavSvg>
      <path
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v9m0 0l-2 2m2-2l-7 7m0 0l-7-7m7 7V4a1 1 0 011-1h3m0 0l2 2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </NavSvg>
  ),
  users: (
    <NavSvg>
      <path
        d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m9-4.13a4 4 0 11-8 0 4 4 0 018 0z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="7" r="4" />
    </NavSvg>
  ),
  services: (
    <NavSvg>
      <path
        d="M4 6h16M4 10h16M4 14h8M4 18h8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </NavSvg>
  ),
  calendar: (
    <NavSvg>
      <path
        d="M8 7V3m8 4V3M5 11h14M5 21h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </NavSvg>
  ),
  transactions: (
    <NavSvg>
      <path
        d="M3 10h18M3 14h18M7 18h10M9 6h6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </NavSvg>
  ),
  plus: (
    <NavSvg>
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </NavSvg>
  ),
  heart: (
    <NavSvg>
      <path
        d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.6 12 20 12 20z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </NavSvg>
  ),
  profile: (
    <NavSvg>
      <circle cx="12" cy="8" r="3.4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" strokeLinecap="round" />
    </NavSvg>
  ),
};

const ADMIN_NAV: DashNavItem[] = [
  { href: "/dashboard", label: "Overview", icon: icons.overview },
  { href: "/dashboard/users", label: "Users", icon: icons.users },
  { href: "/dashboard/services", label: "Services", icon: icons.services },
  { href: "/dashboard/bookings", label: "Bookings", icon: icons.calendar },
  { href: "/dashboard/transactions", label: "Transactions", icon: icons.transactions },
];

const VENDOR_NAV: DashNavItem[] = [
  { href: "/dashboard", label: "Overview", icon: icons.overview },
  { href: "/vendor/my-services", label: "My Services", icon: icons.services },
  { href: "/vendor/booking-requests", label: "Requests", icon: icons.calendar },
  { href: "/vendor/add-service", label: "Add Service", icon: icons.plus },
  { href: "/vendor/subscription", label: "Subscription", icon: icons.transactions },
  { href: "/vendor/profile/settings", label: "Profile", icon: icons.profile },
];

const CUSTOMER_NAV: DashNavItem[] = [
  { href: "/dashboard", label: "Overview", icon: icons.overview },
  { href: "/my-bookings", label: "My Bookings", icon: icons.calendar },
  { href: "/services", label: "Browse Services", icon: icons.heart },
  { href: "/profile/settings", label: "Profile", icon: icons.profile },
];

/** Role-aware workspace navigation shared by every signed-in page. */
export function navForRole(role?: UserRole | null): DashNavItem[] {
  if (role === "admin") return ADMIN_NAV;
  if (role === "vendor") return VENDOR_NAV;
  return CUSTOMER_NAV;
}

/** Admin sidebar nav; kept for the admin sub-pages that pass `nav={DASH_NAV}`. */
export const DASH_NAV: DashNavItem[] = ADMIN_NAV;

export default function DashboardShell({
  title,
  description,
  nav,
  actions,
  children,
}: {
  title: string;
  description?: string;
  nav?: DashNavItem[];
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const role = session?.user.role as UserRole | undefined;
  const items = nav ?? navForRole(role);
  const sectionLabel =
    role === "admin" ? "Admin" : role === "vendor" ? "Vendor" : "Account";

  const signOutClass =
    "mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white/55 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FA4796] disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div className="min-h-screen bg-[#FDFBFC]">
      <div className="mx-auto flex max-w-[90rem]">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden min-h-screen w-56 shrink-0 bg-[#120A18] lg:block">
          <div className="flex h-full flex-col px-4 py-5">
            {/* Section label */}
            <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/25">
              {sectionLabel}
            </p>

            {/* Nav items */}
            <nav aria-label="Dashboard navigation" className="flex-1 space-y-0.5">
              {items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-linear-to-r from-[#D81B7E] to-[#FA4796] text-white shadow-lg shadow-[#D81B7E]/30"
                        : "text-white/40 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {item.icon && <span className="shrink-0">{item.icon}</span>}
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* User chip + sign out */}
            {session && (
              <div className="mt-4 border-t border-white/10 pt-4">
                <div className="mb-3 flex items-center gap-2.5 px-2">
                  <UserAvatar
                    image={session.user.image}
                    name={session.user.name || session.user.email}
                    className="h-8 w-8 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-white">
                      {session.user.name || session.user.email}
                    </p>
                    <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#FA4796]">
                      {ROLE_LABELS[role ?? "user"]}
                    </p>
                  </div>
                </div>
                <SignOutButton className={signOutClass} />
              </div>
            )}
          </div>
        </aside>

        {/* Main area */}
        <main className="min-w-0 flex-1">
          {/* Mobile pill nav */}
          <div className="sticky top-0 z-10 bg-[#120A18] px-4 py-3 lg:hidden">
            <div className="flex gap-2 overflow-x-auto pb-0.5">
              {items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? "bg-linear-to-r from-[#D81B7E] to-[#FA4796] text-white shadow-sm"
                        : "bg-white/10 text-white/50 hover:bg-white/15 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D81B7E]">
                  {ROLE_LABELS[role ?? "user"]} dashboard
                </p>
                <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#190C24] sm:text-3xl">
                  {title}
                </h1>
                {description && (
                  <p className="mt-1.5 max-w-2xl text-sm text-[#190C24]/60">{description}</p>
                )}
              </div>
              {actions && (
                <div className="flex shrink-0 items-center gap-2">{actions}</div>
              )}
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
