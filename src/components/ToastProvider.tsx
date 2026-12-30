"use client";

import { Toaster } from "sonner";

/** Backwards-compatible wrapper; the app layout uses `Providers` instead. */
export default function ToastProvider() {
  return <Toaster position="top-right" />;
}
