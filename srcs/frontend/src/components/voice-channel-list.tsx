import { Label } from "@/components/ui/typography";
import { useVoice } from "@/lib/voice-context";
import { VoiceChannel } from "@/types/server";
import { IconVolume } from "@tabler/icons-react";

export function VoiceChannelItem({ channel }: { channel: VoiceChannel }) {
  const { activeChannelId, join, leave } = useVoice();
  const isActive = activeChannelId === channel.id;

  function handleClick() {
    isActive ? leave() : join(channel.id, channel.name, channel.serverId);
  }

  return (
    <div
      onClick={handleClick}
      className={`flex items-center gap-2 p-1 cursor-pointer hover:bg-base-200 text-base-600 hover:text-base-900 duration-75 hover:duration-0 ${isActive ? "bg-base-200 text-base-900" : ""}`}
    >
      <IconVolume size={16} className={isActive ? "text-green-500" : ""} />
      <Label.Md>{channel.name}</Label.Md>
    </div>
  );
}
