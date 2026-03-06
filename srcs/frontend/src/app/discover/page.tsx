"use client";

import { SearchInput } from "@/components/friend-list";
import { ServerCard } from "@/components/server-card";
import useDiscoverServers from "@/hooks/servers/use-discover-servers";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

export default function DiscoverPage() {
  const t = useTranslations("discover");

  const { data: servers = [] } = useDiscoverServers();

  const [search, setSearch] = useState("");

  const filteredServers = useMemo(() => {
    return servers.filter((server) =>
      server.serverName.toLowerCase().includes(search.toLowerCase()),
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

      <div className="m-1 grid grid-cols-4 gap-1">
        {filteredServers.map((server) => (
          <ServerCard key={server.id} server={server} />
        ))}
      </div>
    </div>
  );
}
