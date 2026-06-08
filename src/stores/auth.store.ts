import { create } from "zustand";
import Cookies from "js-cookie";

interface AuthState {
  accessToken: string | null;
  setAccessToken: (token: string) => void;
  clearAccessToken: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken:
    typeof window !== "undefined" ? Cookies.get("accessToken") || null : null,
  setAccessToken: (token: string) => {
    Cookies.set("accessToken", token, { expires: 7, sameSite: "lax" });
    set({ accessToken: token });
  },
  clearAccessToken: () => {
    Cookies.remove("accessToken");
    set({ accessToken: null });
  },
}));
