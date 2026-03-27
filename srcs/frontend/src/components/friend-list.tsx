import { AvatarStatus } from "@/components/avatar-status";
import { FriendProfileDialog } from "@/components/friend-profile-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/typography";
import useFriend from "@/hooks/friends/use-friend";
import { useUserStatus } from "@/hooks/use-presence";
import { Friend } from "@/types/friend";
import { useTranslations } from "next-intl";
import { ReactNode, useState } from "react";

type Tab = {
  id: string;
  label: string;
};

type TabBarProps = {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
};

export const TabBar = ({ tabs, activeTab, onTabChange }: TabBarProps) => {
  return (
    <div className="flex flex-1 flex-row items-center gap-1 md:flex-none">
      {tabs.map((tab) => (
        <Button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          aria-selected={activeTab === tab.id}
          size={"xs"}
          variant={activeTab === tab.id ? "secondary" : "ghost"}
          className="w-full flex-1 md:w-fit!"
        >
          {tab.label}
        </Button>
      ))}
    </div>
  );
};

type PageHeaderProps = {
  title: ReactNode;
  tabs?: ReactNode;
  actions?: ReactNode;
};

export const PageHeader = ({ title, tabs, actions }: PageHeaderProps) => {
  return (
    <div className="flex flex-row items-center gap-1">
      <Label.Sm>{title}</Label.Sm>
      {tabs && <nav>{tabs}</nav>}
      {actions && <div>{actions}</div>}
    </div>
  );
};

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

type FriendListItemProps = {
  friend: Friend;
  actions?: ReactNode;
};

export const FriendListItem = ({ friend, actions }: FriendListItemProps) => {
  const status = useUserStatus(friend.id);
  const [open, setOpen] = useState(false);
  const { data: profile } = useFriend(open ? friend.id : "");

  return (
    <div className="hover:bg-base-200 flex flex-row items-center justify-between gap-2 p-1 duration-75 hover:duration-0">
      <FriendProfileDialog
        friend={
          profile ?? {
            username: friend.username,
            avatar: friend.avatar,
            bio: "",
            status,
          }
        }
        showActions={false}
        open={open}
        onOpenChange={setOpen}
      >
        <button type="button" className="cursor-pointer">
          <AvatarStatus
            username={friend.username}
            status={status}
            avatar={friend.avatar}
            size="sm"
          />
        </button>
      </FriendProfileDialog>

      {actions && <div>{actions}</div>}
    </div>
  );
};

type FriendListProps = {
  searchBar: ReactNode;
  children: ReactNode;
  count?: number;
  countLabel?: string;
};

export const FriendList = ({ searchBar, children, count, countLabel }: FriendListProps) => {
  const t = useTranslations("friend");
  return (
    <div className="flex flex-1 flex-col gap-1">
      <div className="mb-2">{searchBar}</div>
      <Label.Xs className="text-base-800">
        {countLabel ?? t("count", { count: count ?? 0 })}
      </Label.Xs>
      <div className="flex flex-col overflow-y-auto">{children}</div>
    </div>
  );
};

type FriendActionDropdownProps = {
  children?: ReactNode;
  actions: { label: string; value: string }[];
  onAction: (value: string) => void;
};

export function FriendActionDropdown({
  children,
  actions,
  onAction,
}: FriendActionDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent>
        {actions.map((action) => (
          <DropdownMenuItem
            key={action.value}
            onClick={() => onAction(action.value)}
          >
            {action.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
