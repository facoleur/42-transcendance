import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  showActions?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export const FriendProfileDialog = (props: FriendProfileDialogProps) => {
  const t = useTranslations("friend");

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogTrigger asChild>{props.children}</DialogTrigger>
      <DialogContent>
        <DialogTitle className="sr-only">{props.friend.username}</DialogTitle>
        <DialogDescription className="sr-only">
          {t("viewProfileDescription", { username: props.friend.username })}
        </DialogDescription>
        <div className="flex flex-col gap-4 py-2">
          <div className="relative">
            <Avatar size="xl">
              <AvatarImage
                src={props.friend.avatar}
                alt={props.friend.username}
              />
              <AvatarFallback>
                {getInitials(props.friend.username)}
              </AvatarFallback>
              <AvatarBadge
                className={getStatusBadgeStyle(
                  props.friend.status ?? "offline",
                )}
              />
            </Avatar>
          </div>
          <div className="flex flex-col gap-1">
            <Label.Lg>{props.friend.username}</Label.Lg>
            <Label.Sm>@{props.friend.username}</Label.Sm>
          </div>
          {props.friend.bio && <Body.Sm>{props.friend.bio}</Body.Sm>}
          {props.showActions !== false && <Button>{t("startDm")}</Button>}
        </div>
      </DialogContent>
    </Dialog>
  );
};
