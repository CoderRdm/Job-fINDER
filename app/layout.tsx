import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "StartupApply — AI Job Application Assistant",
  description: "Track startup applications and generate tailored AI application kits",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-slate-900 antialiased`}>
        <Sidebar />
        <main className="lg:pl-64 min-h-screen">
          <div className="p-4 pt-16 lg:p-8 lg:pt-8">{children}</div>
        </main>
        <Toaster />
      </body>
    </html>
  );
}
