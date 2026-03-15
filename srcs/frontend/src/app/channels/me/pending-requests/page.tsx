"use client";

import { ChannelHeader } from "@/components/channel-header";
import {
  FriendList,
  FriendListItem,
  SearchInput,
} from "@/components/friend-list";
import { FriendsHeader } from "@/components/friends-header";
import { Button } from "@/components/ui/button";
import { useAcceptFriendRequest } from "@/hooks/friends/use-accept-friend-request";
import useFriendRequests from "@/hooks/friends/use-pending-requests";
import { useRejectFriendRequest } from "@/hooks/friends/use-reject-friend-request";
import { useRequireAuth } from "@/hooks/use-require-auth";
import logger from "@/lib/logger";
import { matchesSearch } from "@/lib/match-search";
import { FriendRequest } from "@/types/friend";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

const TABS = ["received", "sent"] as const;
type TabId = (typeof TABS)[number];

const tabFilters: Record<
  TabId,
  (request: FriendRequest, userId: string) => boolean
> = {
  received: (request, userId) => request.senderId === userId,
  sent: (request, userId) => request.receiverId === userId,
};

export default function FriendRequestsPage() {
  const t = useTranslations("friend.request");

  const [activeTab, setActiveTab] = useState<TabId>("received");
  const [search, setSearch] = useState("");

  const { user, isLoading: isUserLoading } = useRequireAuth();

  const { data: friendRequests = [], isLoading } = useFriendRequests();
  const { mutate: acceptRequest } = useAcceptFriendRequest();
  const { mutate: rejectRequest } = useRejectFriendRequest();

  logger.info({ friendRequests });

  const filteredFriendRequests = useMemo(() => {
    const filterFn = tabFilters[activeTab];
    return friendRequests.filter(
      (friendRequest) =>
        filterFn(friendRequest, user!.id) &&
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
          // count={filteredFriendRequests.length}
          count={friendRequests.length}
        >
          {filteredFriendRequests.map((pendingRequest) => (
            <FriendListItem
              key={pendingRequest.id}
              friend={pendingRequest}
              actions={
                activeTab === "received" ? (
                  <>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => acceptRequest(pendingRequest.id)}
                    >
                      {t("acceptRequest")}
                    </Button>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => rejectRequest(pendingRequest.id)}
                    >
                      {t("rejectRequest")}
                    </Button>
                  </>
                ) : (
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => rejectRequest(pendingRequest.id)}
                  >
                    {t("cancelRequest")}
                  </Button>
                )
              }
            />
          ))}
        </FriendList>

        {/* <div className="flex-1 overflow-y-auto">
          {filteredFriendRequests.map((pendingRequest) => (
            <FriendListItem
              key={pendingRequest.id}
              friend={pendingRequest}
              actions={
                pendingRequest.status === "received" ? (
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
