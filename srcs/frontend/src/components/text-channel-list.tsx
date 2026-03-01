import { Label } from "@/components/ui/typography";
import { TextChannel } from "@/types/server";
import { IconHash } from "@tabler/icons-react";
import Link from "next/link";

type TextChannelItemProps = {
  channel: TextChannel;
};

const TextChannelItem = ({ channel }: TextChannelItemProps) => (
  <Link
    href={`/channels/${channel.serverId}/${channel.id}`}
    className="hover:bg-base-200 text-base-600 hover:text-base-900 flex items-center gap-2 p-1 duration-75 hover:duration-0"
  >
    <IconHash size={16} />
    <Label.Md>{channel.name}</Label.Md>
  </Link>
);

export { TextChannelItem };
