/**
 * layout.tsx — Auth Route Group Layout
 *
 * Minimal shell layout for all auth pages.
 * Wraps login and verify pages.
 * No sidebar, no header — clean centered auth flow.
 */

import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Login - BCM",
  description: "Sign in to your administrator account",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
