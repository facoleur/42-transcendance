import { auth } from "@/services/auth";
import { getSession } from "next-auth/react";

async function getAuthHeader(): Promise<Record<string, string>> {
  const session =
    typeof window === "undefined" ? await auth() : await getSession();

  if (!session?.accessToken) return {};

  return { Authorization: `Bearer ${session.accessToken}` };
}

export default getAuthHeader;
