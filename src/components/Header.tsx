"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { ROLE_LABELS, type UserRole } from "@/lib/roles";
import UserAvatar from "@/components/UserAvatar";
import SignOutButton from "@/components/SignOutButton";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
];

type IconName =
  | "dashboard"
  | "users"
  | "services"
  | "transactions"
  | "user"
  | "calendar"
  | "heart";

function MenuIcon({ name }: { name: IconName }) {
  const common = {
    "aria-hidden": true as const,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-[18px] w-[18px]",
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="7" height="7" rx="1.6" />
          <rect x="14" y="3" width="7" height="4" rx="1.6" />
          <rect x="14" y="10" width="7" height="11" rx="1.6" />
          <rect x="3" y="13" width="7" height="8" rx="1.6" />
        </svg>
      );
    case "users":
      return (
        <svg {...common}>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3 20a6 6 0 0 1 12 0" />
          <path d="M16 5.2a3.2 3.2 0 0 1 0 5.6" />
          <path d="M18 20a5.6 5.6 0 0 0-2.4-4.5" />
        </svg>
      );
    case "services":
      return (
        <svg {...common}>
          <path d="M12 3l2.4 5.1 5.6.7-4.1 3.9 1 5.6L12 15.6 7.1 18.3l1-5.6L4 8.8l5.6-.7z" />
        </svg>
      );
    case "transactions":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M3 10h18" />
          <path d="M7 15h4" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="16" rx="2.5" />
          <path d="M8 3v4M16 3v4M3 10h18" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.6 12 20 12 20z" />
        </svg>
      );
    case "user":
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.4" />
          <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
      );
  }
}

type MenuLink = { href: string; label: string; icon: IconName };

function accountLinks(role: UserRole | undefined): MenuLink[] {
  if (role === "admin") {
    return [
      { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
      { href: "/dashboard/users", label: "Manage Users", icon: "users" },
      { href: "/dashboard/services", label: "Manage Services", icon: "services" },
      { href: "/dashboard/bookings", label: "Manage Bookings", icon: "calendar" },
      { href: "/dashboard/transactions", label: "Transactions", icon: "transactions" },
    ];
  }

  if (role === "vendor") {
    return [
      { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
      { href: "/vendor/my-services", label: "My Services", icon: "services" },
      { href: "/vendor/booking-requests", label: "Booking Requests", icon: "calendar" },
      { href: "/vendor/add-service", label: "Add Service", icon: "services" },
      { href: "/vendor/subscription", label: "Subscription", icon: "transactions" },
      { href: "/vendor/profile/settings", label: "Profile Settings", icon: "user" },
    ];
  }

  return [
    { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
    { href: "/my-bookings", label: "My Bookings", icon: "calendar" },
    { href: "/services", label: "Browse Services", icon: "heart" },
    { href: "/profile/settings", label: "Profile Settings", icon: "user" },
  ];
}

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { data: session, isPending } = useSession();

  const role = session?.user.role as UserRole | undefined;
  const displayName =
    session?.user.name?.trim() || session?.user.email?.split("@")[0] || "Account";
  const firstName = displayName.split(/\s+/)[0];
  const roleLabel = ROLE_LABELS[role ?? "user"];
  const links = accountLinks(role);

  // Close menus on escape.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close the profile dropdown when clicking outside of it.
  useEffect(() => {
    if (!isProfileOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && !target.closest("[data-profile-menu]")) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isProfileOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-black/10 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-20 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          aria-label="MyWedding — Plan your wedding, your way"
          className="flex shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D81B7E]"
        >
          <Image
            src="/images/MyWedding Logo.png"
            alt="MyWedding — Plan your wedding, your way"
            width={2048}
            height={768}
            priority
            className="h-9 w-auto sm:h-11 lg:h-14"
          />
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1.5 md:flex lg:gap-3"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group relative whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-[#190C24] transition-colors hover:text-[#D81B7E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] lg:px-4 lg:text-[15px]"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-3 bottom-0.5 h-0.5 origin-left scale-x-0 rounded-full bg-[#D81B7E] transition-transform duration-200 group-hover:scale-x-100 lg:inset-x-4"
              />
            </Link>
          ))}
        </nav>

        {/* Desktop auth actions */}
        <div className="hidden shrink-0 items-center gap-3 md:flex">
          {isPending ? (
            <div
              aria-hidden="true"
              className="h-10 w-10 animate-pulse rounded-full bg-black/5"
            />
          ) : session ? (
            <div className="relative" data-profile-menu>
              <button
                type="button"
                onClick={() => setIsProfileOpen((open) => !open)}
                aria-expanded={isProfileOpen}
                aria-haspopup="menu"
                aria-label={isProfileOpen ? "Close profile menu" : "Open profile menu"}
                className="flex items-center gap-2.5 rounded-full border border-black/10 bg-white py-1.5 pl-1.5 pr-3 shadow-sm transition hover:border-[#D81B7E]/30 hover:bg-[#D81B7E]/[0.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E]"
              >
                <UserAvatar
                  image={session.user.image}
                  name={displayName}
                  className="h-8 w-8"
                />
                <span className="hidden max-w-[7rem] truncate text-sm font-medium text-[#190C24] lg:block">
                  {firstName}
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`h-4 w-4 text-[#190C24]/50 transition-transform duration-200 ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {isProfileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-3 w-72 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xl shadow-black/10"
                >
                  <div className="flex items-center gap-3 border-b border-black/5 bg-[#FFF9FC] px-4 py-4">
                    <UserAvatar
                      image={session.user.image}
                      name={displayName}
                      className="h-11 w-11"
                      textClassName="text-sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#190C24]">
                        {displayName}
                      </p>
                      <p className="truncate text-xs text-[#190C24]/55">
                        {session.user.email}
                      </p>
                      <span className="mt-1 inline-block rounded-full bg-[#D81B7E]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D81B7E]">
                        {roleLabel}
                      </span>
                    </div>
                  </div>

                  <div className="p-2">
                    {links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        role="menuitem"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#190C24] transition-colors hover:bg-[#D81B7E]/5 hover:text-[#D81B7E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E]"
                      >
                        <span className="text-[#190C24]/45">
                          <MenuIcon name={link.icon} />
                        </span>
                        {link.label}
                      </Link>
                    ))}
                  </div>

                  <div className="border-t border-black/5 p-2">
                    <SignOutButton
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#D81B7E] transition-colors hover:bg-[#D81B7E]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-[#190C24] transition duration-300 hover:border-[#D81B7E]/30 hover:text-[#D81B7E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] lg:px-5 lg:py-2.5"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-linear-to-r from-[#D81B7E] via-[#E93A92] to-[#FA4796] px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition duration-300 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] lg:px-6 lg:py-2.5"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#190C24] transition-colors hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] md:hidden"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className="h-5 w-5"
          >
            {isMenuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <>
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile navigation */}
      <div
        id="mobile-menu"
        inert={!isMenuOpen}
        className={`absolute inset-x-0 top-full grid overflow-hidden border-b border-black/10 bg-white shadow-lg transition-[grid-template-rows,opacity] duration-300 ease-out md:hidden ${
          isMenuOpen
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-1 px-4 pb-1 pt-3 sm:px-6"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#190C24] transition-colors hover:bg-[#D81B7E]/5 hover:text-[#D81B7E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-2 border-t border-black/5 px-4 pb-5 pt-3 sm:px-6">
            {isPending ? (
              <div
                aria-hidden="true"
                className="h-16 w-full animate-pulse rounded-2xl bg-black/5"
              />
            ) : session ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-[#FFF9FC] p-3">
                  <UserAvatar
                    image={session.user.image}
                    name={displayName}
                    className="h-11 w-11"
                    textClassName="text-sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#190C24]">
                      {displayName}
                    </p>
                    <p className="truncate text-xs text-[#190C24]/55">
                      {session.user.email}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#D81B7E]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#D81B7E]">
                    {roleLabel}
                  </span>
                </div>

                <div className="grid gap-1">
                  {links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#190C24] transition-colors hover:bg-[#D81B7E]/5 hover:text-[#D81B7E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E]"
                    >
                      <span className="text-[#190C24]/45">
                        <MenuIcon name={link.icon} />
                      </span>
                      {link.label}
                    </Link>
                  ))}
                </div>

                <SignOutButton
                  fullWidth
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-black/10 px-4 py-2.5 text-sm font-medium text-[#190C24]/70 transition hover:border-[#D81B7E]/30 hover:text-[#D81B7E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="inline-flex flex-1 items-center justify-center rounded-full border border-black/10 px-4 py-2.5 text-sm font-semibold text-[#190C24] transition hover:border-[#D81B7E]/30 hover:text-[#D81B7E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E]"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="inline-flex flex-1 items-center justify-center rounded-full bg-linear-to-r from-[#D81B7E] via-[#E93A92] to-[#FA4796] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#D81B7E]/25 transition duration-300 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E]"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
