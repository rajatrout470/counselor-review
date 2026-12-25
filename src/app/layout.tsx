import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { Suspense } from "react";
import { AppHeader } from "@/components/AppHeader";
import { Toaster } from "@/components/Toaster";
import "./globals.css";

export const metadata: Metadata = {
  title: "Caseload",
  description: "Weekly review for medical school admissions counselors",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body className="flex min-h-dvh flex-col">
        <Suspense fallback={<div className="h-20" />}>
          <AppHeader />
        </Suspense>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
