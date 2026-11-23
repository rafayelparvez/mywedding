"use client";

import { Toaster } from "react-hot-toast";

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: "#FDFBFC",
          color: "#190C24",
          border: "1px solid rgba(0, 0, 0, 0.1)",
          padding: "16px",
          borderRadius: "12px",
          fontSize: "14px",
          fontWeight: "500",
        },
        success: {
          iconTheme: {
            primary: "#10B981",
            secondary: "#FDFBFC",
          },
        },
        error: {
          iconTheme: {
            primary: "#EF4444",
            secondary: "#FDFBFC",
          },
        },
      }}
    />
  );
}