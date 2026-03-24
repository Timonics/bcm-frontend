/**
 * layout.tsx — Auth Route Group Layout
 *
 * Minimal shell layout for all auth pages.
 * Wraps login and verify pages.
 * No sidebar, no header — clean centered auth flow.
 */

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}