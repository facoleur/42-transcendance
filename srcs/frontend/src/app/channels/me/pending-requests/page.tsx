"use client";

import { ChannelHeader } from "@/components/channel-header";
import {
  FriendList,
  FriendListItem,
  SearchInput,
} from "@/components/friend-list";
import { FriendsHeader } from "@/components/friends-header";
import useFriendRequests from "@/hooks/friends/use-pending-requests";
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

  const { data: friendRequests = [] } = useFriendRequests();

  const filteredFriendRequests = useMemo(() => {
    const filterFn = tabFilters[activeTab];
    return friendRequests.filter(
      (friendRequest) =>
        filterFn(friendRequest) &&
        matchesSearch<FriendRequest>(friendRequest, search),
    );
  }, [friendRequests, search, activeTab]);

  return (
    <div className="flex w-full flex-1 flex-col gap-2">
      <ChannelHeader>
        <FriendsHeader
          title={t("title")}
          tabs={TABS}
          activeTab={activeTab}
          onTabChange={(tabId) => setActiveTab(tabId as TabId)}
          getTabLabel={(tab) => t(tab)}
        />
      </ChannelHeader>

      <div className="flex h-full flex-1 flex-col gap-1">
        {/* <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("searchPlaceholder")}
        />

        <Label.Xs className="text-base-800">
          {t("count", { count: filteredFriendRequests.length })}
        </Label.Xs> */}

        <FriendList
          searchBar={
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={t("searchPlaceholder")}
            />
          }
          count={filteredFriendRequests.length}
        >
          {filteredFriendRequests.map((pendingRequest) => (
            <FriendListItem key={pendingRequest.id} friend={pendingRequest} />
          ))}
        </FriendList>

        {/* <div className="flex-1 overflow-y-auto">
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
        </div> */}
      </div>
    </div>
  );
}
