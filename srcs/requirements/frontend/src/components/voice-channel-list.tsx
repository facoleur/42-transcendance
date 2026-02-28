import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/typography";
import { ServerMember, VoiceChannel } from "@/types/server";
import { IconVolume } from "@tabler/icons-react";

type VoiceChannelUserProps = {
  user: ServerMember;
};

const VoiceChannelUser = ({ user }: VoiceChannelUserProps) => (
  <div className="flex items-center gap-1.5">
    <Avatar size="sm">
      <AvatarImage src={user.avatarUrl} />
      <AvatarFallback>{user.username.charAt(0)}</AvatarFallback>
    </Avatar>
    <Label.Sm>{user.username}</Label.Sm>
  </div>
);

type VoiceChannelItemProps = {
  channel: VoiceChannel;
};

const VoiceChannelItem = ({ channel }: VoiceChannelItemProps) => (
  <div className="flex flex-col">
    <div className="flex items-center gap-2">
      <IconVolume size={16} />
      <Label.Md>{channel.name}</Label.Md>
    </div>
    <div className="ml-6 flex flex-col gap-1">
      {channel.users?.map((user) => (
        <VoiceChannelUser key={user.username} user={user} />
      ))}
    </div>
  </div>
);

type VoiceChannelsListProps = {
  channels: VoiceChannel[];
};

const VoiceChannelsList = ({ channels }: VoiceChannelsListProps) => (
  <div className="flex flex-col gap-2">
    {channels.map((channel) => (
      <VoiceChannelItem key={channel.id} channel={channel} />
    ))}
  </div>
);

export { VoiceChannelsList };
