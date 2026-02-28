"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import useFriends from "@/hooks/friends/use-friends";
import { useDebounce } from "@/hooks/use-debounce";
import { getusernameInitials } from "@/lib/utils";
import { Friend } from "@/types/friend";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";

type NewDmDialogProps = {
  children: React.ReactNode;
};

export const NewDmDialog = ({ children }: NewDmDialogProps) => {
  const t = useTranslations("me");
  const router = useRouter();
  const parentRef = useRef<HTMLDivElement | null>(null);
  const { data: friends = [] } = useFriends();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 50);

  const filteredFriends = useMemo(() => {
    if (!debouncedQuery) return friends;
    const q = debouncedQuery.toLowerCase();
    return friends.filter(
      (f) =>
        f.displayName.toLowerCase().includes(q) ||
        f.username.toLowerCase().includes(q),
    );
  }, [debouncedQuery, friends]);

  const handleStartDm = useCallback(
    (friend: Friend) => {
      // Navigate to DM channel with this friend
      // Replace with your actual DM route logic
      router.push(`/channels/me/${friend.id}`);
      setOpen(false);
    },
    [router],
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("newDm")}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <Input
            placeholder={t("searchFriends")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div
            ref={parentRef}
            className="no-scrollbar -mx-4 flex h-[50vh] flex-col gap-4 overflow-y-auto px-4"
          >
            <VirtualizedFriendList
              friends={filteredFriends}
              parentRef={parentRef}
              onSelect={handleStartDm}
              isOpen={open}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

type FriendRowProps = {
  friend: Friend;
  onSelect: (friend: Friend) => void;
};

const FriendRow = ({ friend, onSelect }: FriendRowProps) => (
  <button
    onClick={() => onSelect(friend)}
    className="hover:bg-accent flex w-full flex-row items-center gap-2 rounded-md p-2 text-left transition-colors"
  >
    <Avatar>
      <AvatarImage src={friend.avatarUrl} alt={friend.displayName} />
      <AvatarFallback>{getusernameInitials(friend.username)}</AvatarFallback>
    </Avatar>
    <div className="flex w-full flex-col leading-none">
      <span className="text-sm">{friend.displayName}</span>
      <span className="text-muted-foreground text-xs">@{friend.username}</span>
    </div>
  </button>
);

type VirtualizedFriendListProps = {
  friends: Friend[];
  parentRef: React.RefObject<HTMLDivElement | null>;
  onSelect: (friend: Friend) => void;
  isOpen: boolean;
};

const VirtualizedFriendList = ({
  friends,
  parentRef,
  onSelect,
  isOpen,
}: VirtualizedFriendListProps) => {
  // eslint-disable-next-line react-hooks/incompatible-library
  const rowVirtualizer = useVirtualizer({
    count: friends.length,
    getScrollElement: () => parentRef?.current ?? null,
    estimateSize: () => 48,
  });

  useLayoutEffect(() => {
    if (!isOpen) return;
    requestAnimationFrame(() => {
      rowVirtualizer.measure();
    });
  }, [isOpen, rowVirtualizer]);

  return (
    <div
      style={{
        height: rowVirtualizer.getTotalSize(),
        position: "relative",
      }}
    >
      {rowVirtualizer.getVirtualItems().map((virtualRow) => {
        const friend = friends[virtualRow.index];
        if (!friend) return null;

        return (
          <div
            key={friend.id}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              transform: `translateY(${virtualRow.start}px)`,
            }}
          >
            <FriendRow friend={friend} onSelect={onSelect} />
          </div>
        );
      })}
    </div>
  );
};
