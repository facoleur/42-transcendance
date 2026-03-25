import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { FriendProfile } from "@/types/friend";
import { useTranslations } from "next-intl";

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Body, Label } from "@/components/ui/typography";
import { getStatusBadgeStyle } from "@/lib/styling";
import { getInitials } from "@/lib/utils";

type FriendProfileDialogProps = {
  friend: FriendProfile;
  children: React.ReactNode;
};

export const FriendProfileDialog = (props: FriendProfileDialogProps) => {
  const t = useTranslations("friend");

  return (
    <Dialog>
      <DialogTrigger asChild>{props.children}</DialogTrigger>
      <DialogContent>
        <div className="flex flex-col gap-4 py-2">
          <div className="relative">
            <Avatar size="xl">
              <AvatarImage
                src={props.friend.avatar}
                alt={props.friend.displayName}
              />
              <AvatarFallback>
                {getInitials(props.friend.displayName)}
              </AvatarFallback>
              <AvatarBadge
                className={getStatusBadgeStyle(
                  props.friend.status ?? "offline",
                )}
              />
            </Avatar>
          </div>
          <div className="flex flex-col gap-1">
            <Label.Lg>{props.friend.displayName}</Label.Lg>
            <Label.Sm>@{props.friend.username}</Label.Sm>
          </div>
          {props.friend.bio && <Body.Sm>{props.friend.bio}</Body.Sm>}
          <Button>{t("startDm")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
