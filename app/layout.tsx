import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { ReactNode } from "react";
import { Toaster } from "sonner";
import { MainNav } from "@/components/layout/main-nav";

export const metadata: Metadata = {
  title: "Adega and Forget",
  description: "Private drinking leaderboard for you and your friends.",
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }]
  }
};

export const viewport: Viewport = {
  themeColor: "#06051a"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen">
        <div className="page-padding flex flex-col gap-5">
          <header className="flex flex-col items-center text-center pt-2">
            <h1>
              <span className="sr-only">Adega and Forget</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt=""
                width={816}
                height={614}
                className="h-28 w-auto drop-shadow-[0_0_18px_rgba(139,92,246,0.45)]"
              />
            </h1>
            <p className="mt-1 text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
              For the men who love beer and love
            </p>
          </header>
          <main className="flex-1 flex flex-col gap-4 animate-float-in">{children}</main>
        </div>
        <MainNav />
        <Toaster
          theme="dark"
          position="top-center"
          toastOptions={{
            classNames: {
              toast: "!bg-[#100e2e]/95 !border !border-white/10 !backdrop-blur-xl !text-foreground !rounded-xl",
              success: "!border-emerald-400/30",
              error: "!border-rose-400/40"
            }
          }}
        />
      </body>
    </html>
  );
}
