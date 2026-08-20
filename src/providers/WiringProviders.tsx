"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { setErrorToast, setUnauthorizedHandler } from "@/lib/api";
import { useAuthStore } from "@/stores/auth.store";

const SESSION_COOKIE = "bcm_access_token";

// Paths whose 401s are expected when the backend session cookie is missing
// (we don't render a redirect for these — the user is still considered logged in
// locally; the dashboard widgets will just show empty states).
const REDIRECT_ON_401 = false; // STOPGAP: backend does not yet send a session cookie

/**
 * WiringProviders wires global side effects to the API layer:
 *  - 401 responses (when REDIRECT_ON_401 is true) redirect to /login and clear the auth store
 *  - All backend errors surface as a sonner toast
 *
 * Mount this once inside <QueryProviders> above the app.
 */
export function WiringProviders({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const clearUser = useAuthStore((s) => s.clearUser);

  useEffect(() => {
    setErrorToast((msg: string) => {
      toast.error(msg);
    });
    setUnauthorizedHandler(() => {
      if (!REDIRECT_ON_401) {
        // Stopgap: backend hasn't been wired to send a session cookie yet.
        // Don't clear local state or bounce the user — let the dashboard render
        // with empty states. Real interception re-enabled once the backend
        // sets `connect.sid` on /auth/verify-otp.
        // We still surface a single toast so the dev knows the API is 401ing.
        toast.error("Session cookie not set by backend — widgets will show empty data");
        return;
      }
      clearUser();
      Cookies.remove(SESSION_COOKIE);
      try {
        router.replace("/login");
      } catch {
        /* SSR no-op */
      }
    });
    return () => {
      setErrorToast(null);
      setUnauthorizedHandler(null);
    };
  }, [router, clearUser]);

  return <>{children}</>;
}

export default WiringProviders;
