"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Toaster } from "sonner";

/**
 * Client-side providers: TanStack Query cache for backend data and Sonner for
 * toast notifications (styled to match the MyWedding visual language).
 */
export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
          mutations: {
            retry: 0,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="top-right"
        duration={4000}
        toastOptions={{
          style: {
            background: "#FDFBFC",
            color: "#190C24",
            border: "1px solid rgba(0, 0, 0, 0.1)",
            borderRadius: "12px",
            fontSize: "14px",
            fontWeight: 500,
          },
        }}
      />
    </QueryClientProvider>
  );
}
