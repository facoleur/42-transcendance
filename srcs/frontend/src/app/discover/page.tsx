"use client";

import { SearchInput } from "@/components/friend/friend-list";
import { ServerCard } from "@/components/server/server-card";
import useDiscoverServers from "@/hooks/servers/use-discover-servers";
import { useUserServers } from "@/hooks/servers/use-user-servers";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

export default function DiscoverPage() {
  const t = useTranslations("discover");

  const { data: servers = [], joinServer } = useDiscoverServers();
  const { data: joinedServers = [] } = useUserServers();

  const joinedIds = useMemo(
    () => new Set(joinedServers.map((s) => s.id)),
    [joinedServers],
  );

  const [search, setSearch] = useState("");

  const filteredServers = useMemo(() => {
    return servers.filter((server) =>
      server.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [servers, search]);

  return (
    <div className="flex w-full flex-col gap-4 overflow-y-auto">
      <div className="flex w-full flex-row items-center justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("searchPlaceholder")}
        />
      </div>

      <div className="m-1 grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-4">
        {filteredServers.map((server) => (
          <ServerCard
            key={server.id}
            server={server}
            isJoined={joinedIds.has(server.id)}
            joinServer={joinServer}
          />
        ))}
      </div>
    </div>
  );
}
