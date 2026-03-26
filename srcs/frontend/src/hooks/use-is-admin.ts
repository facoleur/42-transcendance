"use client";

import useServerUserRole from "@/hooks/servers/use-server-user-role";

function useIsAdmin(serverId: string): boolean {
  const role = useServerUserRole(serverId);

  return role === "admin" || role === "owner";
}

export { useIsAdmin };
