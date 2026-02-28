"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";

export const InviteFriendDialog = () => {
  const t = useTranslations("friend");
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

  const handleInvite = useCallback((friend: Friend) => {
    // Handle invite logic here
    console.log("Inviting:", friend.username);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">{t("inviteFriends")}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("inviteFriends")}</DialogTitle>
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
              onInvite={handleInvite}
              inviteLabel={t("invite")}
              isOpen={open}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// export const InviteFriendDialog = () => {
//   const t = useTranslations("friend");

//   const parentRef = useRef(null);

//   const [open, setOpen] = useState(false);
//   const [query, setQuery] = useState("");
//   const debouncedQuery = useDebounce(query, 50);

//   const filteredFriends = useMemo(() => {
//     if (!debouncedQuery) return mockFriends;

//     const q = debouncedQuery.toLowerCase();
//     return mockFriends.filter(
//       (f) =>
//         f.displayName.toLowerCase().includes(q) ||
//         f.username.toLowerCase().includes(q),
//     );
//   }, [debouncedQuery]);

//   // eslint-disable-next-line react-hooks/incompatible-library
//   const rowVirtualizer = useVirtualizer({
//     count: filteredFriends.length,
//     getScrollElement: () => parentRef.current,
//     estimateSize: () => 40,
//   });

//   useLayoutEffect(() => {
//     if (!open) return;

//     requestAnimationFrame(() => {
//       rowVirtualizer.measure();
//     });
//   }, [open, rowVirtualizer]);

//   console.log(rowVirtualizer.getVirtualItems());

//   return (
//     <Dialog open={open} onOpenChange={setOpen}>
//       <DialogTrigger asChild>
//         <Button variant="outline">{t("inviteFriends")}</Button>
//       </DialogTrigger>
//       <DialogContent>
//         <DialogHeader>
//           <DialogTitle>{t("inviteFriends")}</DialogTitle>
//         </DialogHeader>

//         <div className="flex flex-col gap-4">
//           <Input
//             placeholder={t("searchFriends")}
//             value={query}
//             onChange={(e) => setQuery(e.target.value)}
//           />
//           <div
//             ref={parentRef}
//             className="no-scrollbar -mx-4 flex h-[50vh] flex-col gap-4 overflow-y-auto px-4"
//           >
//             <div
//               style={{
//                 height: rowVirtualizer.getTotalSize(),
//                 position: "relative",
//               }}
//             >
//               {rowVirtualizer.getVirtualItems().map((virtualRow) => {
//                 const friend = filteredFriends[virtualRow.index];
//                 if (!friend) {
//                   return null;
//                 }
//                 return (
//                   <div
//                     key={friend.id}
//                     style={{
//                       position: "absolute",
//                       top: 0,
//                       left: 0,
//                       width: "100%",
//                       transform: `translateY(${virtualRow.start}px)`,
//                     }}
//                   >
//                     <div className="flex flex-row items-center gap-2">
//                       <Avatar>
//                         <AvatarImage
//                           src={friend.avatarUrl}
//                           alt={friend.displayName}
//                         />
//                         <AvatarFallback>
//                           {getusernameInitials(friend.username)}
//                         </AvatarFallback>
//                       </Avatar>
//                       <div className="flex w-full flex-col gap-[-10px] leading-none">
//                         <span className="text-sm">{friend.displayName}</span>
//                         <span className="text-xs">{friend.username}</span>
//                       </div>
//                       <Button variant="ghost" size={"sm"}>
//                         {t("invite")}
//                       </Button>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// };

type FriendRowProps = {
  friend: Friend;
  onInvite: (friend: Friend) => void;
  inviteLabel: string;
};

const FriendRow = ({ friend, onInvite, inviteLabel }: FriendRowProps) => (
  <div className="flex flex-row items-center gap-2">
    <Avatar>
      <AvatarImage src={friend.avatarUrl} alt={friend.displayName} />
      <AvatarFallback>{getusernameInitials(friend.username)}</AvatarFallback>
    </Avatar>
    <div className="flex w-full flex-col gap-[-10px] leading-none">
      <span className="text-sm">{friend.displayName}</span>
      <span className="text-muted-foreground text-xs">{friend.username}</span>
    </div>
    <Button variant="ghost" size="sm" onClick={() => onInvite(friend)}>
      {inviteLabel}
    </Button>
  </div>
);

type VirtualizedFriendListProps = {
  friends: Friend[];
  parentRef: React.RefObject<HTMLDivElement | null>;
  onInvite: (friend: Friend) => void;
  inviteLabel: string;
  estimateSize?: number;
  isOpen: boolean; // Add this prop
};

const VirtualizedFriendList = ({
  friends,
  parentRef,
  onInvite,
  inviteLabel,
  estimateSize = 40,
  isOpen, // Add this
}: VirtualizedFriendListProps) => {
  // eslint-disable-next-line react-hooks/incompatible-library
  const rowVirtualizer = useVirtualizer({
    count: friends.length,
    getScrollElement: () => parentRef?.current ?? null,
    estimateSize: () => estimateSize,
  });

  // Re-measure when dialog opens (scroll element becomes available)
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
            <FriendRow
              friend={friend}
              onInvite={onInvite}
              inviteLabel={inviteLabel}
            />
          </div>
        );
      })}
    </div>
  );
};
