import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Label } from "@/components/ui/typography";
import { useUserStatus } from "@/hooks/use-presence";
import { getStatusBadgeStyle } from "@/lib/styling";
import { getInitials } from "@/lib/utils";
import { ChannelMessage } from "@/types/dm";
import Link from "next/link";

type DmListItemProps = {
  dm: ChannelMessage;
};

const DmListItem = ({ dm }: DmListItemProps) => {
  const recipientStatus = useUserStatus(String(dm.recipientId));

  console.log("from dm list: ", dm.name, dm.recipientId, recipientStatus);

  return (
    <Link
      href={`/channels/me/${dm.id}`}
      className="hover:bg-base-200 text-base-600 hover:text-base-900 flex items-center gap-2 px-1 py-1 duration-75 hover:duration-0"
    >
      <Avatar size="sm">
        <AvatarImage src={dm.recipientAvatarUrl} alt={dm.name} />
        <AvatarFallback>{getInitials(dm.name)}</AvatarFallback>
        <AvatarBadge className={getStatusBadgeStyle(recipientStatus)} />
      </Avatar>

      <div className="flex w-full flex-col">
        <div className="flex w-full items-center justify-between gap-2">
          <Label.Sm className="truncate">{dm.name}</Label.Sm>
          {dm.unreadCount && dm.unreadCount > 0 && (
            <Label.Xs className="bg-base-300 px-1 py-px font-medium">
              {dm.unreadCount}
            </Label.Xs>
          )}
        </div>
      </div>
    </Link>
  );
};

type DmsListProps = {
  dms: ChannelMessage[];
};

const DmsList = ({ dms }: DmsListProps) => (
  <div className="flex flex-col">
    {dms.map((dm) => (
      <DmListItem key={dm.id} dm={dm} />
    ))}
  </div>
);

export { DmsList };
