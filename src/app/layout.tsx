import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { Suspense } from "react";
import { Toaster } from "@/components/ui/Toaster";
import { TopBar, TopBarFrame } from "@/components/TopBar";
import { THEME_SCRIPT } from "@/store/themeScript";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: "Caseload",
  description: "Weekly review for medical school admissions counselors",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // The script changes data-theme before React starts, so the two won't match.
    <html lang="en" className={manrope.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Suspense fallback={<TopBarFrame />}>
          <TopBar />
        </Suspense>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
