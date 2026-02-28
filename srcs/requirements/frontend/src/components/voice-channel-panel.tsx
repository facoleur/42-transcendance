import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/typography";
import { getusernameInitials } from "@/lib/utils";
import type { VoiceParticipant } from "@/types/voice-panel";

type VoiceChannelPanelProps = {
  participants: VoiceParticipant[];
};

export const VoiceChannelPanel = ({ participants }: VoiceChannelPanelProps) => {
  const n = participants.length;
  const cols = Math.ceil(Math.sqrt(n));

  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
      }}
    >
      {participants.map((p) => (
        <VoiceParticipant key={p.username} participant={p} />
      ))}
    </div>
  );
};

type VoiceParticipantProps = {
  participant: VoiceParticipant;
};

const VoiceParticipant = ({ participant }: VoiceParticipantProps) => {
  return (
    <div>
      <Avatar>
        <AvatarImage src={participant.avatarUrl} />
        <AvatarFallback>
          {getusernameInitials(participant.username)}
        </AvatarFallback>
      </Avatar>
      <Label.Md>{participant.username}</Label.Md>
    </div>
  );
};
