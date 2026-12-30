"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/api-client";
import { SpinnerIcon } from "@/components/auth/icons";

/**
 * Real sign-out button.
 *
 * `signOut()` clears the better-auth session cookie and updates the client
 * session store, so `useSession()` immediately reports "signed out". We then
 * navigate home and refresh so the server re-reads the cookie jar as well.
 */
export default function SignOutButton({
  className,
  label = "Sign out",
  fullWidth = false,
}: {
  className?: string;
  label?: string;
  fullWidth?: boolean;
}) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);

    clearAuthToken();
    try {
      const result = await signOut();
      if (result?.error) {
        console.error("Sign out failed:", result.error);
      }
    } catch (err) {
      console.error("Sign out failed:", err);
    }

    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isSigningOut}
      className={
        className ??
        `inline-flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-[#190C24]/70 transition hover:border-[#D81B7E]/30 hover:text-[#D81B7E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B7E] disabled:cursor-not-allowed disabled:opacity-60 ${
          fullWidth ? "w-full" : ""
        }`
      }
    >
      {isSigningOut ? (
        <SpinnerIcon className="h-4 w-4" />
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
          <path d="M10 17l-5-5 5-5" />
          <path d="M5 12h11" />
        </svg>
      )}
      <span>{isSigningOut ? "Signing out…" : label}</span>
    </button>
  );
}
