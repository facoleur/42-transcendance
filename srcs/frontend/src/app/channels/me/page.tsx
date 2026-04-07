"use client";

import { ChannelHeader } from "@/components/channel/channel-header";
import { AddFriendDialog } from "@/components/friend/add-friend-dialog";
import { BlockUserDialog } from "@/components/friend/block-user-dialog";
import {
  FriendList,
  FriendListItem,
  SearchInput,
} from "@/components/friend/friend-list";
import { FriendsHeader } from "@/components/friend/friends-header";
import { RemoveFriendDialog } from "@/components/friend/remove-friend-dialog";
import { Button } from "@/components/ui/button";
import { useBlockedUsers } from "@/hooks/friends/use-blocked-users";
import useFriends from "@/hooks/friends/use-friends";
import { useUnblockUser } from "@/hooks/friends/use-unblock-user";
import { matchesSearch } from "@/lib/match-search";
import { useSocketStore } from "@/stores/socket-store";
import { Friend } from "@/types/friend";
import { IconBan, IconUserMinus } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

const TABS = ["all", "online", "blocked"] as const;
type TabId = (typeof TABS)[number];

export default function FriendsPage() {
  const t = useTranslations("friend");

  const [activeTab, setActiveTab] = useState<TabId>("all");
  const [search, setSearch] = useState("");

  const { data: friends = [] } = useFriends();
  const { data: blockedUsers = [] } = useBlockedUsers();
  const presences = useSocketStore((s) => s.presences);

  const displayed = useMemo(() => {
    if (activeTab === "blocked") {
      return blockedUsers.filter((u) => matchesSearch<Friend>(u, search));
    }
    return friends.filter((friend) => {
      if (activeTab === "online" && presences.get(friend.id) !== "online")
        return false;
      return matchesSearch<Friend>(friend, search);
    });
  }, [friends, blockedUsers, activeTab, search, presences]);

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
          count={displayed.length}
          countLabel={t(`${activeTab}Count`, { count: displayed.length })}
        >
          {displayed.map((friend) => (
            <FriendListItem
              key={friend.id}
              friend={friend}
              actions={
                activeTab === "blocked" ? (
                  <UnblockButton userId={friend.id} label={t("unblock")} />
                ) : (
                  <>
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
                )
              }
            />
          ))}
        </FriendList>
      </div>
    </div>
  );
}

function UnblockButton({ userId, label }: { userId: string; label: string }) {
  const { submit: unblock, isPending } = useUnblockUser(userId);
  return (
    <Button
      size="xs"
      variant="ghost"
      onClick={() => unblock()}
      disabled={isPending}
    >
      {label}
    </Button>
  );
}
