"use client";

// import getAuthHeader from "@/services/get-auth-header";

// const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

"/api/users/get"
const BASE_URL = ""

async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit & { auth?: boolean },
): Promise<T> {
  const { headers, ...rest } = options ?? {};

  console.log("endpoint", `${BASE_URL}${endpoint}`);

  const res = await fetch(`${BASE_URL}/api/${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      // ...(auth && (await getAuthHeader())),
      ...headers,
    },
    credentials: "include",
    ...rest,
  });

//   console.log("res:   ", res);

  if (!res.ok) {
    throw res;
  }

  return res.json();
}

export const api = {
  get: <T>(url: string, opts?: RequestInit) =>
    fetchAPI<T>(url, { method: "GET", ...opts }),
  post: <T>(url: string, body: unknown, opts?: RequestInit) =>
    fetchAPI<T>(url, { method: "POST", body: JSON.stringify(body), ...opts }),
  put: <T>(url: string, body: unknown, opts?: RequestInit) =>
    fetchAPI<T>(url, { method: "PUT", body: JSON.stringify(body), ...opts }),
  patch: <T>(url: string, body: unknown, opts?: RequestInit) =>
    fetchAPI<T>(url, { method: "PATCH", body: JSON.stringify(body), ...opts }),
  delete: <T>(url: string, opts?: RequestInit) =>
    fetchAPI<T>(url, { method: "DELETE", ...opts }),
};
