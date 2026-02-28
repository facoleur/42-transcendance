"use client";

import { SearchInput } from "@/components/friend-list";
import { ServerCard } from "@/components/server-card";
import { Label } from "@/components/ui/typography";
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
    <div className="w-full overflow-y-auto">
      <div className="flex flex-row items-center justify-between gap-1">
        <Label.Sm>{t("title")}</Label.Sm>
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("searchPlaceholder")}
        />
      </div>

      <div className="grid grid-cols-4 gap-4">
        {filteredServers.map((server) => (
          <ServerCard key={server.id} server={server} />
        ))}
      </div>
    </div>
  );
}
