"use client";

import { AddFriendDialog } from "@/components/add-friend-dialog";
import { ChannelHeader } from "@/components/channel-header";
import {
  FriendList,
  FriendListItem,
  SearchInput,
} from "@/components/friend-list";
import { FriendsHeader } from "@/components/friends-header";
import { Button } from "@/components/ui/button";
import { useReceivedFriendRequests } from "@/hooks/friends/use-received-friend-request";
import { useSentFriendRequests } from "@/hooks/friends/use-sent-friend-requests";
import { useUpdateFriendRequest } from "@/hooks/friends/use-update-friend-request";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useSocketStore } from "@/lib/socket-store";
import { FriendRequest } from "@/types/friend";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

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

  const { data: sentRequests = [], isLoading: isSentLoading } =
    useSentFriendRequests();
  const { data: receivedRequests = [], isLoading: isReceivedLoading } =
    useReceivedFriendRequests();

  // const { submit: acceptRequest } = useAcceptFriendRequest();
  // const { submit: rejectRequest } = useRejectFriendRequest();

  const { submit: updateRequest } = useUpdateFriendRequest();

  // const filteredFriendRequests = useMemo(() => {
  //   const filterFn = tabFilters[activeTab];
  //   return friendRequests.filter(
  //     (friendRequest) =>
  //       filterFn(friendRequest, user!.id) &&
  //       matchesSearch<FriendRequest>(friendRequest, search),
  //   );
  // }, [friendRequests, search, activeTab]);

  const friendRequests: FriendRequest[] =
    activeTab === "received" ? receivedRequests : sentRequests;

  //  const filteredFriendRequests = friendRequests.filter((friendRequest) =>
  //    friendRequest.senderUsername.toLowerCase().includes(search.toLowerCase()) ||
  //    friendRequest.receiverUsername.toLowerCase().includes(search.toLowerCase()),
  //  );

  const socket = useSocketStore();
  useEffect(() => {
    socket.on("friend:requests", (payload) => {
      console.log("payload: ", payload);
    });
  }, []);

  return (
    <div className="flex w-full flex-1 flex-col gap-2">
      <ChannelHeader>
        <FriendsHeader
          title={t("title")}
          tabs={TABS}
          activeTab={activeTab}
          onTabChange={(tabId) => setActiveTab(tabId as TabId)}
          getTabLabel={(tab) => t(tab)}
          action={
            <AddFriendDialog
              trigger={<Button size={"xs"}>{t("addFriend")}</Button>}
            />
          }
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
          {friendRequests.map((pendingRequest) => (
            <FriendListItem
              key={pendingRequest.id}
              friend={pendingRequest}
              actions={
                activeTab === "received" ? (
                  <>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() =>
                        updateRequest({
                          targetUserId: pendingRequest.senderId,
                          status: "accept",
                        })
                      }
                    >
                      {t("acceptRequest")}
                    </Button>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() =>
                        updateRequest({
                          targetUserId: pendingRequest.senderId,
                          status: "reject",
                        })
                      }
                    >
                      {t("rejectRequest")}
                    </Button>
                  </>
                ) : (
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => {
                      console.log("clicked!");

                      return updateRequest({
                        targetUserId: pendingRequest.receiverId,
                        status: "cancel",
                      });
                    }}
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
