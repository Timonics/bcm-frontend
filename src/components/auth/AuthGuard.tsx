"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth.store";

/**
 * Drop this inside any layout that should redirect to /login when no user
 * is in the auth store. Server-side: the backend session cookie is the
 * source of truth; this guard handles client-only hydration safety.
 *
 * `mounted` gates the redirect/loading decision on the client-only pass:
 * this component renders identically on the server and on the client's
 * first paint (both show the loading state), then re-checks `user` once
 * mounted. Zustand's persisted store rehydrates from localStorage
 * synchronously before the client bundle finishes evaluating (i.e. before
 * this component ever renders in the browser), so by the time `mounted`
 * flips true, `user` already reflects the real logged-in state.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !user) {
      router.replace("/login");
    }
  }, [mounted, user, router]);

  if (!mounted || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen text-muted-foreground">
        Redirecting...
      </div>
    );
  }

  return <>{children}</>;
}

export default AuthGuard;
