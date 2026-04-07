"use client";

import { ChannelHeader } from "@/components/channel/channel-header";
import { SearchInput } from "@/components/friend/friend-list";
import { FriendsHeader } from "@/components/friend/friends-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/typography";
import { useBlockedUsers } from "@/hooks/friends/use-blocked-users";
import { useUnblockUser } from "@/hooks/friends/use-unblock-user";
import { matchesSearch } from "@/lib/match-search";
import { getInitials } from "@/lib/utils";
import { Friend } from "@/types/friend";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

const TABS = ["blocked"] as const;

export default function BlockedUsersPage() {
  const t = useTranslations("friend");
  const [search, setSearch] = useState("");

  const { data: blockedUsers = [] } = useBlockedUsers();

  const filtered = useMemo(
    () => blockedUsers.filter((u) => matchesSearch<Friend>(u, search)),
    [blockedUsers, search],
  );

  return (
    <div className="flex w-full flex-1 flex-col gap-2">
      <ChannelHeader>
        <FriendsHeader
          title={t("title")}
          tabs={TABS}
          activeTab="blocked"
          onTabChange={() => {}}
          getTabLabel={() => t("blocked")}
        />
      </ChannelHeader>

      <div className="flex h-full flex-1 flex-col gap-1">
        <div className="flex flex-1 flex-col gap-1">
          <div className="mb-2">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={t("searchPlaceholder")}
            />
          </div>
          <Label.Xs className="text-base-800">
            {t("blockedCount", { count: filtered.length })}
          </Label.Xs>
          <div className="flex flex-col overflow-y-auto">
            {filtered.map((user) => (
              <BlockedUserRow key={user.id} user={user} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BlockedUserRow({ user }: { user: Friend }) {
  const t = useTranslations("friend");
  const { submit: unblock, isPending } = useUnblockUser(user.id);

  return (
    <div className="hover:bg-base-200 flex flex-row items-center justify-between gap-2 p-1 duration-75 hover:duration-0">
      <div className="flex flex-row items-center gap-2">
        <Avatar size="sm">
          <AvatarImage src={user.avatar} alt={user.username} />
          <AvatarFallback>{getInitials(user.username)}</AvatarFallback>
        </Avatar>
        <Label.Sm>{user.username}</Label.Sm>
      </div>
      <Button
        size="xs"
        variant="ghost"
        onClick={() => unblock()}
        disabled={isPending}
      >
        {t("unblock")}
      </Button>
    </div>
  );
}
