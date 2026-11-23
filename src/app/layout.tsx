import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToastProvider from "@/components/ToastProvider";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "WedPlan - Plan Your Perfect Wedding",
  description: "Wedding Planning & Vendor Marketplace - Find trusted vendors for your special day",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={manrope.className}>
      <body className="min-h-screen flex flex-col antialiased">
        <ToastProvider />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
