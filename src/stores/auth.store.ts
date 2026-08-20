import { create } from "zustand";
import { persist } from "zustand/middleware";
import Cookies from "js-cookie";
import { SESSION_COOKIE } from "@/stores/session";

/**
 * Authenticated user shape — mirrors AuthUserDto from the live backend.
 * POST /auth/verify-otp returns this. The user is stored client-side so
 * the UI can read it; actual request authorization is handled by the
 * session cookie set by the backend (withCredentials: true).
 *
 * While the backend is not yet setting a Set-Cookie header, we set a
 * presence marker at SESSION_COOKIE so the Next.js proxy
 * (src/proxy.ts) lets the user through. Once the backend ships the
 * real cookie, that marker becomes redundant.
 */
export interface AuthUser {
  id: string;
  email: string;
  fullName?: string;
  roles: string[];
  loggedInAt?: string;
}

const setSessionCookie = (user: AuthUser | null) => {
  if (user) {
    Cookies.set(SESSION_COOKIE, "1", {
      expires: 7,
      sameSite: "lax",
      path: "/",
    });
  } else {
    Cookies.remove(SESSION_COOKIE, { path: "/" });
  }
};

interface AuthState {
  user: AuthUser | null;
  setUser: (user: AuthUser) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => {
        setSessionCookie(user);
        set({ user: { ...user, loggedInAt: new Date().toISOString() } });
      },
      clearUser: () => {
        setSessionCookie(null);
        set({ user: null });
      },
    }),
    {
      name: "bcm_auth_user",
      partialize: (state) => ({ user: state.user }),
      // Re-set the cookie on every rehydrate (e.g. after a page reload) so
      // the Next.js proxy keeps the user in. This is a no-op if the cookie
      // is already present.
      //
      // NOTE: this callback can fire synchronously during store construction
      // (sync storage like localStorage), before `useAuthStore` itself is
      // assigned — referencing the `useAuthStore` binding by name in here
      // throws a swallowed TDZ error. Only use the `state` param.
      onRehydrateStorage: () => (state) => {
        if (state?.user) setSessionCookie(state.user);
      },
    },
  ),
);
