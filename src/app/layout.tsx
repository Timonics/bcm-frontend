/* Root layout — applies global styles and Satoshi font
   to the entire application */

import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}