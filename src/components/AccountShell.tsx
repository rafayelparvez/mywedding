"use client";

import type { ReactNode } from "react";
import DashboardShell, {
  navForRole as dashboardNavForRole,
  type DashNavItem,
} from "@/components/DashboardShell";
import type { UserRole } from "@/lib/roles";

export type AccountNavItem = DashNavItem;

/** Role-aware navigation for the unified workspace shell. */
export function navForRole(role?: UserRole | null): AccountNavItem[] {
  return dashboardNavForRole(role);
}

/** Every role has a single dashboard at `/dashboard`. */
export function dashboardHrefForRole(role?: UserRole | null): string {
  void role;
  return "/dashboard";
}

/**
 * Compatibility wrapper around the shared `DashboardShell` so all signed-in
 * areas (customer, vendor, admin) use one workspace layout and navigation.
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
  return (
    <DashboardShell
      title={title}
      description={description}
      nav={nav}
      actions={actions}
    >
      {children}
    </DashboardShell>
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
