import axios, { AxiosRequestConfig, Method } from "axios";
import type { ApiResponse } from "@/types/api.types";

export interface BackendCallOptions {
  method: Method;
  path: string;
  data?: any;
  params?: any;
  // Optional override token (rarely used — backend uses session cookies).
  token?: string;
  headers?: Record<string, string>;
  responseType?: "json" | "blob";
  silent?: boolean; // suppress global error toast (e.g. background polls)
}

const ENV_BASE = process.env.NEXT_PUBLIC_API_URL;
if (!ENV_BASE) {
  throw new Error(
    "❌ NEXT_PUBLIC_API_URL is not defined in environment variables",
  );
}
const BASE_URL = ENV_BASE.replace(/\/+$/, "");

// Re-exported from the central types module.
export type { ApiResponse };

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  onUnauthorized = handler;
}

type ErrorToast = (msg: string) => void;
let toastError: ErrorToast | null = null;
export function setErrorToast(fn: ErrorToast | null) {
  toastError = fn;
}

export async function callBackend<T = any>(
  options: BackendCallOptions,
): Promise<ApiResponse<T>> {
  const { method, path, data, params, token, headers, responseType, silent } =
    options;

  const url = path.startsWith("http") ? path : `${BASE_URL}${path}`;

  const config: AxiosRequestConfig = {
    url,
    method,
    data,
    params,
    responseType: responseType ?? "json",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    timeout: 30000,
    // Backend uses session cookies; credentials must be sent on every request.
    withCredentials: true,
  };

  try {
    const response = await axios(config);
    const body = response.data;

    // Some endpoints wrap payload in { data: ... } (sometimes alongside a
    // `total` count) — unwrap to the inner payload either way. No consumer
    // in this codebase reads `total` off the wrapper, so always unwrap.
    const data2 =
      body && typeof body === "object" && !Array.isArray(body) && "data" in body
        ? body.data
        : body;
    return { success: true, data: data2 as T, status: response.status };
  } catch (error: any) {
    const status = error.response?.status || 500;
    const rawMessage =
      error.response?.data?.message || error.message || "Unknown error";
    const errors = error.response?.data?.errors || null;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(", ")
      : String(rawMessage);

    if (status === 401 && onUnauthorized) {
      try {
        onUnauthorized();
      } catch {
        /* ignore handler errors */
      }
    }

    if (!silent && toastError) {
      toastError(message);
    }

    return { success: false, message, status, errors };
  }
}

// Public surface — typed `ApiResponse<any>` so existing services can keep
// reading `response.success` / `response.data` / `response.message`.
export const api = {
  get: (
    path: string,
    options: Partial<Omit<BackendCallOptions, "method" | "path">> = {},
  ): Promise<ApiResponse<any>> =>
    callBackend<any>({ method: "GET", path, ...options }),

  post: (
    path: string,
    data?: any,
    options: Partial<Omit<BackendCallOptions, "method" | "path" | "data">> = {},
  ): Promise<ApiResponse<any>> =>
    callBackend<any>({ method: "POST", path, data, ...options }),

  put: (
    path: string,
    data?: any,
    options: Partial<Omit<BackendCallOptions, "method" | "path" | "data">> = {},
  ): Promise<ApiResponse<any>> =>
    callBackend<any>({ method: "PUT", path, data, ...options }),

  patch: (
    path: string,
    data?: any,
    options: Partial<Omit<BackendCallOptions, "method" | "path" | "data">> = {},
  ): Promise<ApiResponse<any>> =>
    callBackend<any>({ method: "PATCH", path, data, ...options }),

  delete: (
    path: string,
    options: Partial<Omit<BackendCallOptions, "method" | "path">> = {},
  ): Promise<ApiResponse<any>> =>
    callBackend<any>({ method: "DELETE", path, ...options }),
};
