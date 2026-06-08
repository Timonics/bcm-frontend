import axios, { AxiosRequestConfig, Method } from "axios";

export interface BackendCallOptions {
  method: Method;
  path: string;
  data?: any;
  params?: any;
  token?: string;
  headers?: Record<string, string>;
}

const BASE_URL = "/backend";
if (!BASE_URL) {
  throw new Error(
    "❌ NEXT_PUBLIC_API_URL is not defined in environment variables",
  );
}

export async function callBackend(options: BackendCallOptions) {
  const { method, path, data, params, token, headers } = options;
  const url = `${BASE_URL}${path}`;
  const config: AxiosRequestConfig = {
    url,
    method,
    data,
    params,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    timeout: 15000,
    withCredentials: true,
  };
  console.log("🚀 [API REQUEST]", method, url, { data, params });
  try {
    const response = await axios(config);
    console.log(
      "✅ [API RESPONSE]",
      method,
      url,
      response.status,
      response.data,
    );
    const responseData = response.data.data ?? response.data;

    // If this is a paginated response (has data array AND total), return the whole response
    if (
      response.data.data &&
      Array.isArray(response.data.data) &&
      typeof response.data.total === "number"
    ) {
      return {
        success: true,
        data: response.data, // full paginated object
        status: response.status,
      };
    }

    // Otherwise, return the unwrapped data
    return {
      success: true,
      data: responseData,
      status: response.status,
    };
  } catch (error: any) {
    const status = error.response?.status || 500;
    const message =
      error.response?.data?.message || error.message || "Unknown error";
    const errors = error.response?.data?.errors || null;
    console.error("❌ [API ERROR]", method, url, status, message, errors);
    return {
      success: false,
      message,
      status,
      errors,
    };
  }
}

export const api = {
  get: (
    path: string,
    options: Partial<Omit<BackendCallOptions, "method" | "path">> = {},
  ) => callBackend({ method: "GET", path, ...options }),
  post: (
    path: string,
    data?: any,
    options: Partial<Omit<BackendCallOptions, "method" | "path" | "data">> = {},
  ) => callBackend({ method: "POST", path, data, ...options }),
  put: (
    path: string,
    data?: any,
    options: Partial<Omit<BackendCallOptions, "method" | "path" | "data">> = {},
  ) => callBackend({ method: "PUT", path, data, ...options }),
  patch: (
    path: string,
    data?: any,
    options: Partial<Omit<BackendCallOptions, "method" | "path" | "data">> = {},
  ) => callBackend({ method: "PATCH", path, data, ...options }),
  delete: (
    path: string,
    options: Partial<Omit<BackendCallOptions, "method" | "path">> = {},
  ) => callBackend({ method: "DELETE", path, ...options }),
};
