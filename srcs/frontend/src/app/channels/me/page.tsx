"use client";

import { AddFriendDialog } from "@/components/add-friend-dialog";
import { BlockUserDialog } from "@/components/block-user-dialog";
import { ChannelHeader } from "@/components/channel-header";
import {
  FriendList,
  FriendListItem,
  SearchInput,
} from "@/components/friend-list";
import { FriendsHeader } from "@/components/friends-header";
import { RemoveFriendDialog } from "@/components/remove-friend-dialog";
import { Button } from "@/components/ui/button";
import useFriends from "@/hooks/friends/use-friends";
import { matchesSearch } from "@/lib/match-search";
import { useSocketStore } from "@/lib/socket-store";
import { Friend } from "@/types/friend";
import { IconBan, IconMessage, IconUserMinus } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

const TABS = ["all", "online", "blocked"] as const;
type TabId = (typeof TABS)[number];

export default function FriendsPage() {
  const t = useTranslations("friend");

  const [activeTab, setActiveTab] = useState<TabId>("all");
  const [search, setSearch] = useState("");

  const { data: friends } = useFriends();
  const presences = useSocketStore((s) => s.presences);

  console.log("friends: ", friends);

  const filteredFriends = useMemo(() => {
    return (
      friends?.filter((friend) => {
        if (activeTab === "online" && presences.get(friend.id) !== "online") return false;
        if (activeTab === "blocked") return false; // TODO: needs blocked users data
        return matchesSearch<Friend>(friend, search);
      }) ?? []
    );
  }, [friends, activeTab, search, presences]);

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
        <FriendList
          searchBar={
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={t("searchPlaceholder")}
            />
          }
          count={filteredFriends.length}
        >
          {filteredFriends.map((friend) => (
            <FriendListItem
              key={friend.id}
              friend={friend}
              actions={
                <>
                  <Button size="icon-sm" variant="ghost" tooltip={t("startDm")}>
                    <IconMessage size={16} />
                  </Button>

                  <RemoveFriendDialog
                    friendId={friend.id}
                    username={friend.username}
                  >
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      tooltip={t("removeFriend")}
                    >
                      <IconUserMinus size={16} />
                    </Button>
                  </RemoveFriendDialog>

                  <BlockUserDialog friend={friend}>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      tooltip={t("blockUser")}
                    >
                      <IconBan size={16} />
                    </Button>
                  </BlockUserDialog>
                </>
              }
            />
          ))}
        </FriendList>
      </div>
    </div>
  );
}
