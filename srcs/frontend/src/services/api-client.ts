"use client";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const { headers, ...rest } = options ?? {};

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...headers, // override si défini
    },
    ...rest,
  });

  if (!res.ok) throw res;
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
