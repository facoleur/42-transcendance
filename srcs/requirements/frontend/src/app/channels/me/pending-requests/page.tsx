"use client";

import { FriendListItem, SearchInput, TabBar } from "@/components/friend-list";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/typography";
import usePendingRequests from "@/hooks/friends/use-pending-requests";
import { matchesSearch } from "@/lib/match-search";
import { FriendRequest } from "@/types/friend";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

const TABS = ["received", "sent"] as const;
type TabId = (typeof TABS)[number];

const tabFilters: Record<TabId, (request: FriendRequest) => boolean> = {
  received: (request) => request.direction === "received",
  sent: (request) => request.direction === "sent",
};

export default function FriendRequestsPage() {
  const t = useTranslations("friend.request");

  const [activeTab, setActiveTab] = useState<TabId>("received");
  const [search, setSearch] = useState("");

  const { data: friendRequests = [] } = usePendingRequests();

  const filteredFriendRequests = useMemo(() => {
    const filterFn = tabFilters[activeTab];
    return friendRequests.filter(
      (friendRequest) =>
        filterFn(friendRequest) &&
        matchesSearch<FriendRequest>(friendRequest, search),
    );
  }, [friendRequests, search, activeTab]);

  return (
    <div className="w-full">
      <div className="flex flex-row items-center gap-1">
        <Label.Sm>{t("title")}</Label.Sm>
        <TabBar
          tabs={TABS.map((tab) => ({ id: tab, label: t(tab) }))}
          activeTab={activeTab}
          onTabChange={(tabId) => setActiveTab(tabId as TabId)}
        />
      </div>

      <div className="flex h-full flex-1 flex-col">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("searchPlaceholder")}
        />
        <Label.Sm>
          {t("count", { count: filteredFriendRequests.length })}
        </Label.Sm>
        <div className="flex-1 overflow-y-auto">
          {filteredFriendRequests.map((pendingRequest) => (
            <FriendListItem
              key={pendingRequest.id}
              friend={pendingRequest}
              actions={
                pendingRequest.direction === "received" ? (
                  <>
                    <Button size={"sm"} variant="ghost">
                      {t("acceptRequest")}
                    </Button>
                    <Button size={"sm"} variant="ghost">
                      {t("rejectRequest")}
                    </Button>
                  </>
                ) : (
                  <Button size={"sm"} variant="ghost">
                    {t("cancelRequest")}
                  </Button>
                )
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
