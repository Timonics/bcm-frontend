/* Root layout — applies global styles and Satoshi font
   to the entire application */

import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import QueryProvider from "@/providers/QueryProviders";
import WiringProviders from "@/providers/WiringProviders";
import { Toaster } from "sonner";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "BCM Manager",
  description: "Church administration system for modern ministry management",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body>
        <QueryProvider>
          <WiringProviders>
            {children}
          </WiringProviders>
          <Toaster richColors/>
        </QueryProvider>
      </body>
    </html>
  );
}
