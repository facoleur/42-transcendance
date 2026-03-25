import { AvatarStatus } from "@/components/avatar-status";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Label } from "@/components/ui/typography";
import { UserSettingsDialog } from "@/components/user-settings-dialog";
import { useUploadAvatar } from "@/hooks/users/use-upload-avatar";
import { VoiceChannel } from "@/types/server";
import { User, UserControlPanelSetup } from "@/types/user";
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
  user: User;
  presenceStatus: "online" | "offline";
  setup: UserControlPanelSetup;
  channel?: VoiceChannel;
  onToggleMute: () => void;
  onToggleDeafen: () => void;
  onLeave?: () => void;
};

export const UserControlPanel = ({
  user,
  presenceStatus,
  setup,
  channel,
  onToggleMute,
  onToggleDeafen,
  onLeave,
}: UserControlPanelProps) => {
  const t = useTranslations("userControlPanel");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mutate: uploadAvatar } = useUploadAvatar();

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

          <Button variant="ghost" size="icon-sm" onClick={onLeave}>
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
          className="cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <AvatarStatus
            username={user?.username}
            status={presenceStatus}
            avatar={user?.avatar ?? undefined}
          />
        </button>

        <div className="flex items-center">
          <ButtonGroup hoverAll>
            <Button variant="ghost" size="icon-sm" onClick={onToggleMute}>
              {setup.isMicrophoneMuted ? (
                <IconMicrophoneOff />
              ) : (
                <IconMicrophone />
              )}
            </Button>
            <Button variant="ghost" size="icon-sm" className="w-4">
              <IconChevronDown />
            </Button>
          </ButtonGroup>
          <ButtonGroup hoverAll>
            <Button variant="ghost" size="icon-sm" onClick={onToggleDeafen}>
              {setup.isHeadphonesMuted ? (
                <IconHeadphonesOff />
              ) : (
                <IconHeadphones />
              )}
            </Button>
            <Button variant="ghost" size="icon-sm" className="w-4">
              <IconChevronDown />
            </Button>
          </ButtonGroup>
          <UserSettingsDialog>
            <Button variant="ghost" size="icon-sm">
              <IconSettings />
            </Button>
          </UserSettingsDialog>
        </div>
      </div>
    </div>
  );
};
