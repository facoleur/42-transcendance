import { AvatarStatus } from "@/components/ui/avatar-status";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Label } from "@/components/ui/typography";
import { AudioOutputDropdown } from "@/components/user/audio-output-dropdown";
import { UserSettingsDialog } from "@/components/user/user-settings-dialog";
import { useUploadAvatar } from "@/hooks/users/use-upload-avatar";
import { useVoice } from "@/lib/voice-context";
import { VoiceChannel } from "@/types/server";
import { User } from "@/types/user";
import {
  IconChevronDown,
  IconHeadphones,
  IconHeadphonesOff,
  IconMicrophone,
  IconMicrophoneOff,
  IconPhoneEnd,
  IconSettings,
} from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";

type UserControlPanelProps = {
  // setup: UserControlPanelSetup;
  // onToggleMute: () => void;
  // updateVolume: (value: number) => void;
  // onToggleDeafen: () => void;
  user: User;
  presenceStatus: "online" | "offline";
  channel?: VoiceChannel;
  onLeave?: () => void;
};

export const UserControlPanel = ({
  // setup,
  // onToggleMute,
  // updateVolume,
  // onToggleDeafen,
  // channel,
  // onLeave,
  user,
  presenceStatus,
}: UserControlPanelProps) => {
  const t = useTranslations("userControlPanel");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutate: uploadAvatar } = useUploadAvatar();

  const {
    channel,
    muted,
    deaf,
    volume,
    toggleMuted,
    toggleDeaf,
    changeVolume,
    leave,
  } = useVoice();

  return (
    <div className="flex flex-col gap-3">
      {channel && (
        <div className="flex flex-row items-center justify-between gap-2">
          <div className="flex flex-col gap-1 leading-none">
            <Label.Sm className="text-base-900 font-medium">
              {t("voiceConnected")}
            </Label.Sm>
            <Label.Xs className="text-base-600">{channel.name}</Label.Xs>
          </div>

          <Button variant="ghost" size="icon-sm" onClick={leave}>
            <IconPhoneEnd />
          </Button>
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadAvatar(file);
            e.target.value = "";
          }}
        />
        <button
          className="max-w-20 cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <AvatarStatus
            username={user.username}
            status={presenceStatus}
            avatar={user.avatar ?? ""}
          />
        </button>

        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon-sm"
            tooltip={t("mute")}
            onClick={() => toggleMuted()}
          >
            {muted ? <IconMicrophoneOff /> : <IconMicrophone />}
          </Button>

          <ButtonGroup hoverAll>
            <Button
              variant="ghost"
              size="icon-sm"
              tooltip={t("deafen")}
              onClick={() => toggleDeaf()}
            >
              {deaf ? <IconHeadphonesOff /> : <IconHeadphones />}
            </Button>

            <AudioOutputDropdown volume={volume} changeVolume={changeVolume}>
              <Button
                variant="ghost"
                size="icon-sm"
                className="w-4"
                tooltip={t("outputOptions")}
              >
                <IconChevronDown />
              </Button>
            </AudioOutputDropdown>
          </ButtonGroup>

          <UserSettingsDialog>
            <Button variant="ghost" size="icon-sm" tooltip={t("settings")}>
              <IconSettings />
            </Button>
          </UserSettingsDialog>
        </div>
      </div>
    </div>
  );
};
