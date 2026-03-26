import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/typography";
import { getInitials } from "@/lib/utils";
import { FriendRequest } from "@/types/friend";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export const SearchInput = ({
  value,
  onChange,
  placeholder,
}: SearchInputProps) => {
  return (
    <Input
      type="search"
      value={value}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
        onChange(e.target.value)
      }
      placeholder={placeholder}
    />
  );
};

type FriendRequestListItemProps = {
  request: FriendRequest;
  direction: "sent" | "received";
  actions?: ReactNode;
};

export const FriendRequestListItem = ({
  request,
  direction,
  actions,
}: FriendRequestListItemProps) => {
  const user = direction === "received" ? request.sender : request.receiver;
  const username = user.username;
  const avatar = user.avatar;

  return (
    <div className="hover:bg-base-200 flex flex-row items-center justify-between gap-2 p-1 duration-75 hover:duration-0">
      <div className="flex flex-row items-center gap-2">
        <Avatar size="sm">
          <AvatarImage src={avatar} alt={username} />
          <AvatarFallback>{getInitials(username)}</AvatarFallback>
        </Avatar>
        <Label.Sm>{username}</Label.Sm>
      </div>

      {actions && <div className="flex gap-1">{actions}</div>}
    </div>
  );
};

type FriendRequestListProps = {
  searchBar: ReactNode;
  children: ReactNode;
  count?: number;
};

export const FriendRequestList = ({
  searchBar,
  children,
  count,
}: FriendRequestListProps) => {
  const t = useTranslations("friend");
  return (
    <div className="flex flex-1 flex-col gap-1">
      <div className="mb-2">{searchBar}</div>
      <Label.Xs className="text-base-800">
        {t("count", { count: count ?? 0 })}
      </Label.Xs>
      <div className="flex flex-col overflow-y-auto">{children}</div>
    </div>
  );
};
