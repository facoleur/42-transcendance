"use client";

import { ChannelHeader } from "@/components/channel/channel-header";
import { AddFriendDialog } from "@/components/friend/add-friend-dialog";
import {
  FriendRequestList,
  FriendRequestListItem,
  SearchInput,
} from "@/components/friend/friend-request-list";
import { FriendsHeader } from "@/components/friend/friends-header";
import { Button } from "@/components/ui/button";
import { useReceivedFriendRequests } from "@/hooks/friends/use-received-friend-request";
import { useSentFriendRequests } from "@/hooks/friends/use-sent-friend-requests";
import { useUpdateFriendRequest } from "@/hooks/friends/use-update-friend-request";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useSocketStore } from "@/stores/socket-store";
import { FriendRequest } from "@/types/friend";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

const TABS = ["received", "sent"] as const;
type TabId = (typeof TABS)[number];

export default function FriendRequestsPage() {
  const t = useTranslations("friend.request");

  const [activeTab, setActiveTab] = useState<TabId>("received");
  const [search, setSearch] = useState("");

  const { user, isLoading: isUserLoading } = useRequireAuth();

  const { data: sentRequests = [], isLoading: isSentLoading } =
    useSentFriendRequests();
  const { data: receivedRequests = [], isLoading: isReceivedLoading } =
    useReceivedFriendRequests();

  const { submit: updateRequest } = useUpdateFriendRequest();

  const friendRequests: FriendRequest[] =
    activeTab === "received" ? receivedRequests : sentRequests;
  const socket = useSocketStore();
  useEffect(() => {
    socket.on("friend:requests", () => {});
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
        <FriendRequestList
          searchBar={
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={t("searchPlaceholder")}
            />
          }
          countLabel={t(`${activeTab}Count`, { count: friendRequests.length })}
        >
          {friendRequests.map((pendingRequest) => (
            <FriendRequestListItem
              key={pendingRequest.id}
              request={pendingRequest}
              direction={activeTab}
              actions={
                activeTab === "received" ? (
                  <>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() =>
                        updateRequest({
                          targetUserId: pendingRequest.sender.id,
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
                          targetUserId: pendingRequest.sender.id,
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
                      return updateRequest({
                        targetUserId: pendingRequest.receiver.id,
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
        </FriendRequestList>
      </div>
    </div>
  );
}
