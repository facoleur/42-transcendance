import { Label } from "@/components/ui/typography";
import { TextChannel } from "@/types/server";
import { IconHash } from "@tabler/icons-react";
import Link from "next/link";

type TextChannelItemProps = {
  channel: TextChannel;
};

const TextChannelItem = ({ channel }: TextChannelItemProps) => (
  <Link
    href={`/channels/server/${channel.id}`}
    className="flex items-center gap-2"
  >
    <IconHash size={16} />
    <Label.Md>{channel.name}</Label.Md>
  </Link>
);

type TextChannelsListProps = {
  channels: TextChannel[];
};

const TextChannelsList = ({ channels }: TextChannelsListProps) => (
  <>
    {channels.map((channel) => (
      <TextChannelItem key={channel.id} channel={channel} />
    ))}
  </>
);

export { TextChannelsList };
