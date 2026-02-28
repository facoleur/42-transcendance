import { AvatarStatus } from "@/components/avatar-status";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Label } from "@/components/ui/typography";
import { UserSettingsDialog } from "@/components/user-settings-dialog";
import { UserControlPanelSetup } from "@/types/user";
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

type UserControlPanelProps = {
  setup: UserControlPanelSetup;
};

export const UserControlPanel = ({ setup }: UserControlPanelProps) => {
  const t = useTranslations("userControlPanel");

  return (
    <div>
      {setup.isInVoiceChannel && (
        <div className="flex flex-row items-center justify-between gap-2">
          <Label.Sm>{t("voiceConnected")}</Label.Sm>

          <Button variant="ghost" size="icon-sm">
            <IconPhoneEnd />
          </Button>
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <AvatarStatus
          username="John Doe"
          status="online"
          avatar="https://github.com/shadcn.png"
        />

        <div className="flex items-center gap-2">
          <ButtonGroup hoverAll>
            <Button variant="ghost" size="icon-sm">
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
            <Button variant="ghost" size="icon-sm">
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
