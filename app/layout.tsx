import type { Metadata } from "next";
import "./globals.css";
import { ReactNode } from "react";
import { Toaster } from "sonner";
import { MainNav } from "@/components/layout/main-nav";

export const metadata: Metadata = {
  title: "BIERLEGENDS",
  description: "Private beer-fuelled leaderboard for the 20 legendary drinkers.",
  manifest: "/manifest.json",
  icons: [{ rel: "icon", url: "/icon.svg" }]
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#050509] text-white min-h-screen">
        <div className="page-padding flex flex-col gap-3">
          <header className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight beer-text">BIERLEGENDS</h1>
              <p className="text-[11px] text-neutral-400">
                Voor de mannen die houden van bier en liefde.
              </p>
              <p  className="text-[11px] text-neutral-400">
                made by skinny gilly 
              </p>
            </div>
          </header>
          <main className="flex-1 flex flex-col gap-3">{children}</main>
        </div>
        <MainNav />
        <Toaster richColors theme="dark" />
      </body>
    </html>
  );
}

