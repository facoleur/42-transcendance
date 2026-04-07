import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Label } from "@/components/ui/typography";
import { getStatusBadgeStyle } from "@/lib/styling";
import { getInitials } from "@/lib/utils";
import { UserStatus } from "@/types/user";
import { useTranslations } from "next-intl";

export type AvatarStatusProps = {
  username: string;
  status: UserStatus;
  avatar?: string;
  size?: "default" | "xs" | "sm" | "lg" | "xl";
  showUsername?: boolean;
};

export const AvatarStatus = ({
  username,
  status,
  avatar,
  size = "default",
  showUsername = true,
}: AvatarStatusProps) => {
  const t = useTranslations("user.presence");
  return (
    <div className="flex flex-row items-center gap-2">
      <Avatar size={size}>
        <AvatarImage src={avatar} alt="user avatar" />
        <AvatarFallback>{getInitials(username)}</AvatarFallback>
        <AvatarBadge className={getStatusBadgeStyle(status)} />
      </Avatar>
      {showUsername && (
        <div className="flex max-w-full flex-col gap-1 leading-none">
          <Label.Sm className="text-base-900 flex-1 truncate">
            {username}
          </Label.Sm>
          <Label.Xs className="text-base-600">{t(status)}</Label.Xs>
        </div>
      )}
    </div>
  );
};
