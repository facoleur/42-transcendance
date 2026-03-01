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
  <div className="hover:bg-base-200 text-base-600 hover:text-base-900 flex flex-col p-1 duration-75 hover:duration-0">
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

export { VoiceChannelItem };
