import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { getStatusBadgeStyle } from "@/lib/styling";
import { getusernameInitials } from "@/lib/utils";
import { UserStatus } from "@/types/user";

export type AvatarStatusProps = {
  username: string;
  status: UserStatus;
  avatar?: string;
  size?: "default" | "xs" | "sm" | "lg" | "xl";
};

export const AvatarStatus = ({
  size = "default",
  username,
  status,
  avatar,
}: AvatarStatusProps) => {
  return (
    <div className="flex flex-row items-center gap-2">
      <Avatar size={size}>
        <AvatarImage src={avatar} alt="user avatar" />
        <AvatarFallback>{getusernameInitials(username)}</AvatarFallback>
        <AvatarBadge className={getStatusBadgeStyle(status)} />
      </Avatar>
      <div className="flex flex-col gap-[-10px] leading-none">
        <span className="text-xs">{username}</span>
        <span className="text-2xs">{status}</span>
      </div>
    </div>
  );
};
