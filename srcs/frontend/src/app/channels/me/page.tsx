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
import useFriends from "@/hooks/friends/use-friends";
import { matchesSearch } from "@/lib/match-search";
import { Friend } from "@/types/friend";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

const TABS = ["online", "all", "blocked"] as const;
type TabId = (typeof TABS)[number];

const tabFilters: Record<TabId, (friend: Friend) => boolean> = {
  online: (friend) => friend.status === "online",
  all: () => true,
  blocked: () => false, // TODO: needs blocked users data
};

export default function FriendsPage() {
  const t = useTranslations("friend");

  const [activeTab, setActiveTab] = useState<TabId>("online");
  const [search, setSearch] = useState("");

  const { data: friends } = useFriends();
  const filteredFriends = useMemo(() => {
    const tabFilter = tabFilters[activeTab];

    return (
      friends?.filter(
        (friend) => tabFilter(friend) && matchesSearch<Friend>(friend, search),
      ) ?? []
    );
  }, [friends, activeTab, search]);

  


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
            <FriendListItem key={friend.id} friend={friend} />
          ))}
        </FriendList>
        {/* <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("searchPlaceholder")}
        />

        <Label.Xs className="text-base-800">
          {t("count", { count: filteredFriends.length })}
        </Label.Xs>

        <div className="flex-1 overflow-y-auto">
          {filteredFriends.map((friend) => (
            <FriendListItem
              key={friend.id}
              friend={friend}
              actions={
                <>
                  <Button size={"icon-sm"} variant="ghost">
                    {<IconMessage />}
                  </Button>

                  <FriendActionDropdown
                    actions={[
                      { label: t("removeFriend"), value: "remove" },
                      { label: t("blockUser"), value: "block" },
                    ]}
                    onAction={(value) => {
                      console.log(value);
                    }}
                  >
                    <Button size={"icon-sm"} variant="ghost">
                      {<IconDots />}
                    </Button>
                  </FriendActionDropdown>
                </>
              }
            />
          ))}
        </div> */}
      </div>
    </div>
  );
}
