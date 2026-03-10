import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/typography";
import { VoiceParticipant } from "@/hooks/voice";
import { useVoice } from "@/lib/voice-context";
import { VoiceChannel } from "@/types/server";
import { IconVolume } from "@tabler/icons-react";

export function VoiceChannelItem({ channel }: { channel: VoiceChannel }) {
  const { activeChannelId, presence, join, leave } = useVoice();
  const isActive = activeChannelId === channel.id;
  const participants = presence[channel.id] ?? [];

  function handleClick() {
    isActive ? leave() : join(channel.id, channel.name, channel.serverId);
  }

  return (
    <div
      onClick={handleClick}
      className={`flex flex-col p-1 cursor-pointer hover:bg-base-200 text-base-600 hover:text-base-900 duration-75 hover:duration-0 ${isActive ? "bg-base-200 text-base-900" : ""}`}
    >
      <div className="flex items-center gap-2">
        <IconVolume size={16} className={isActive ? "text-green-500" : ""} />
        <Label.Md>{channel.name}</Label.Md>
      </div>

      {participants.length > 0 && (
        <div className="ml-6 mt-1 flex flex-col gap-1">
          {participants.map((p) => <ParticipantRow key={p.peerId} participant={p} />)}
        </div>
      )}
    </div>
  );
}

function ParticipantRow({ participant }: { participant: VoiceParticipant }) {
  return (
    <div className="flex items-center gap-1.5">
      <Avatar size="sm">
        <AvatarImage src={participant.avatarUrl} />
        <AvatarFallback>{participant.username.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      <Label.Sm className={participant.isSpeaking ? "text-green-500" : ""}>
        {participant.username}
      </Label.Sm>
    </div>
  );
}
